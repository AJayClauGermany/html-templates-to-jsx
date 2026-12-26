/** One function per tool: take an example's files and data, return the HTML it really produces. */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { transformAsync } from "@babel/core";
import { transform as compileAstro } from "@astrojs/compiler-rs";
import { compileScript, compileTemplate, parse as parseVue } from "vue/compiler-sfc";
import { compile as compileSvelte } from "svelte/compiler";
import { compile as compileMarko } from "@marko/compiler";
import { compile as compileTsrx } from "@tsrx/react";
import { build } from "esbuild";
import ejs from "ejs";
import Handlebars from "handlebars";
import { Liquid } from "liquidjs";
import nunjucks from "nunjucks";

const WORK = join(import.meta.dirname, "../.verify");

const mainOf = (files) => files.find((file) => file.main);

/* ── Template languages ─────────────────────────────────────────── */

/** Engines that aren't written in JavaScript. Each runs once and renders all of its examples in one go. */
export const BATCHES = {
  jinja: { command: ["python3", "jinja.py"], hint: "pip install jinja2" },
  jinjax: { command: ["python3", "jinja.py"], hint: "pip install jinjax" },
  twig: { command: ["php", "php/render.php"], hint: "composer install -d verify/php" },
  blade: { command: ["php", "php/render.php"], hint: "composer install -d verify/php" },
};

export function renderBatch(tool, jobs) {
  const [program, script] = BATCHES[tool].command;
  const input = JSON.stringify(
    jobs.map(({ files, data }) => ({
      tool,
      data,
      main: mainOf(files).name,
      files: Object.fromEntries(files.map(({ name, code }) => [name, code])),
    })),
  );
  const result = spawnSync(program, [join(import.meta.dirname, script)], { input, encoding: "utf8" });
  if (result.status !== 0) return { unavailable: result.stderr?.trim().split("\n").at(-1) || `${program} not found` };
  return JSON.parse(result.stdout);
}

function renderNunjucks({ files, data }) {
  const loader = { getSource: (name) => {
    const file = files.find((entry) => entry.name === name);
    return file && { src: file.code, path: name, noCache: true };
  } };
  return new nunjucks.Environment(loader, { autoescape: true }).render(mainOf(files).name, data);
}

function renderLiquid({ files, data }) {
  const templates = Object.fromEntries(files.map(({ name, code }) => [name.replace(/\.liquid$/, ""), code]));
  // Shopify and Jekyll do not escape by default, so neither does this.
  return new Liquid({ templates }).parseAndRender(mainOf(files).code, data);
}

function renderHandlebars({ files, data }) {
  const env = Handlebars.create();
  for (const { name, main, code } of files) {
    if (name.endsWith(".js")) new Function("Handlebars", code)(env);
    else if (!main) env.registerPartial(name.replace(/\.hbs$/, ""), code);
  }
  return env.compile(mainOf(files).code)(data);
}

function renderEjs({ files, data }) {
  const includer = (name) => ({ template: files.find((file) => file.name === `${name}.ejs`)?.code });
  return ejs.render(mainOf(files).code, data, { includer });
}

/* ── Compiled tools ─────────────────────────────────────────────── */

const JSX_RUNTIMES = { react: "react", preact: "preact", ssx: "@lumeland/ssx", hono: "hono/jsx", native: "react", ink: "react", tsrx: "react", tiny: "tiny" };

/** Short JSX examples are bare markup; give them a component to live in. */
function asModule(code, data) {
  if (/^export default/m.test(code)) return code;
  return `export default function Example({ ${Object.keys(data).join(", ")} }) {\nreturn <>${code}</>;\n}`;
}

const compilers = {
  async vue(code, name, data) {
    const template = /^<template>|<script/m.test(code) ? code : `<template>${code}</template>`;
    const source = /<script/.test(code) ? code : `<script setup>defineProps(${JSON.stringify(Object.keys(data))})</script>\n${template}`;
    const { descriptor, errors } = parseVue(source, { filename: name });
    if (errors.length) throw errors[0];
    const script = compileScript(descriptor, { id: name, inlineTemplate: true, templateOptions: { ssr: true, ssrCssVars: [] } });
    if (compileTemplate({ source: descriptor.template.content, id: name, filename: name, ssr: true, ssrCssVars: [] }).errors.length) throw new Error("template error");
    return script.content;
  },
  async svelte(code, name, data) {
    const names = Object.keys(data);
    const source = /<script/.test(code) || !names.length ? code : `<script>let { ${names.join(", ")} } = $props();</script>\n${code}`;
    return compileSvelte(source, { generate: "server", filename: name }).js.code;
  },
  async astro(code, name, data) {
    const source = code.startsWith("---") ? code : `---\nconst { ${Object.keys(data).join(", ")} } = Astro.props;\n---\n${code}`;
    // The options Astro's own Vite plugin passes; without `resolvePath` it emits code for an older runtime.
    const result = compileAstro(source, {
      filename: name,
      internalURL: "astro/compiler-runtime",
      resultScopedSlot: true,
      resolvePath: (specifier) => specifier,
    });
    const fatal = result.diagnostics?.find((item) => item.severity === 1 || item.severity === "error");
    if (fatal) throw new Error(fatal.text);
    return result.code;
  },
  async marko(code, name) {
    // Marko looks for imported tags on disk.
    return (await compileMarko(code, join(WORK, "marko", name), { output: "html" })).code;
  },
  async tsrx(code, name) {
    return (await compileTsrx(code, name)).code;
  },
  async solid(code, name, data) {
    const result = await transformAsync(asModule(code, data), {
      filename: name,
      configFile: false,
      babelrc: false,
      plugins: [["@solidjs/babel-plugin", { generate: "ssr", hydratable: false }]],
    });
    return result.code;
  },
};

let counter = 0;

/** Bundle an example's virtual files into one module and import it. */
async function load(tool, { id, files, data }) {
  const main = mainOf(files);
  const outfile = join(WORK, `${id}-${tool}-${counter++}.mjs`);
  if (tool === "marko") {
    mkdirSync(join(WORK, "marko"), { recursive: true });
    for (const { name, code } of files) writeFileSync(join(WORK, "marko", name), code);
  }
  await build({
    entryPoints: ["example:main"],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    packages: "external",
    logLevel: "silent",
    jsx: "automatic",
    jsxImportSource: JSX_RUNTIMES[tool],
    alias: {
      "react-native": "react-native-web",
      "tiny/jsx-runtime": join(import.meta.dirname, "../src/_lib/tiny-runtime.js"),
    },
    plugins: [{
      name: "example",
      setup(api) {
        api.onResolve({ filter: /^example:main$/ }, () => ({ path: main.name, namespace: "example" }));
        api.onResolve({ filter: /^\./ }, ({ path }) => ({ path: basename(path), namespace: "example" }));
        api.onLoad({ filter: /.*/, namespace: "example" }, async ({ path }) => {
          const file = files.find(({ name }) => name === path);
          if (!file) return { errors: [{ text: `${id}/${tool} imports ${path}, which is not one of its files` }] };
          const compile = compilers[tool];
          const contents = compile ? await compile(file.code, path, file.main ? data : {}) : file.main ? asModule(file.code, data) : file.code;
          return { contents, loader: compile && tool !== "tsrx" ? "ts" : "tsx", resolveDir: WORK };
        });
      },
    }],
  });
  return (await import(pathToFileURL(outfile))).default;
}

const renderers = {
  async react(Component, data) {
    const [{ renderToStaticMarkup }, { createElement }] = await Promise.all([import("react-dom/server"), import("react")]);
    // React 19 puts a preload hint in front of images. It is an optimisation, not part of the example.
    return renderToStaticMarkup(createElement(Component, data)).replace(/<link rel="preload"[^>]*>/g, "");
  },
  async preact(Component, data) {
    const [{ renderToString }, { h }] = await Promise.all([import("preact-render-to-string"), import("preact")]);
    return renderToString(h(Component, data));
  },
  async solid(Component, data) {
    const { renderToString, createComponent } = await import("@solidjs/web");
    return renderToString(() => createComponent(Component, data));
  },
  async ssx(Component, data) {
    const { jsx, renderComponent } = await import("@lumeland/ssx/jsx-runtime");
    return renderComponent(jsx(Component, data));
  },
  async hono(Component, data) {
    const { jsx } = await import("hono/jsx");
    return String(await jsx(Component, data));
  },
  async vue(Component, data) {
    const [{ renderToString }, { createSSRApp }] = await Promise.all([import("vue/server-renderer"), import("vue")]);
    return renderToString(createSSRApp(Component, data));
  },
  async svelte(Component, data) {
    const { render } = await import("svelte/server");
    return render(Component, { props: data }).body;
  },
  async astro(Component, data) {
    const { experimental_AstroContainer } = await import("astro/container");
    return (await experimental_AstroContainer.create()).renderToString(Component, { props: data });
  },
};
renderers.native = renderers.react;
renderers.tsrx = renderers.react;
renderers.marko = async (template, data) => String(await template.render(data));
renderers.tiny = async (Component, data) => String(Component(data));
renderers.ink = async (Component, data) => {
  const [{ renderToString }, { createElement }] = await Promise.all([import("ink"), import("react")]);
  return renderToString(createElement(Component, data)).replace(/[╭╮╰╯─│]|\x1b\[[\d;]*m/g, "");
};

const templateRenderers = { nunjucks: renderNunjucks, liquid: renderLiquid, handlebars: renderHandlebars, ejs: renderEjs };

export async function render(tool, job) {
  if (templateRenderers[tool]) return templateRenderers[tool](job);
  return renderers[tool](await load(tool, job), job.data);
}

/* ── Motion Canvas draws to a canvas, so it is type-checked instead ── */

export function typecheckMotion(jobs) {
  const dir = join(WORK, "motion");
  mkdirSync(dir, { recursive: true });
  for (const { id, files } of jobs) writeFileSync(join(dir, `${id}.tsx`), mainOf(files).code);
  const compilerOptions = {
    target: "ES2022", module: "ESNext", moduleResolution: "Bundler", strict: true, noEmit: true, skipLibCheck: true,
    jsx: "react-jsx", jsxImportSource: "@motion-canvas/2d/lib", lib: ["ES2022", "DOM"], types: [],
  };
  writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions, include: ["*.tsx"] }));
  const tsc = spawnSync(process.execPath, [join(import.meta.dirname, "../node_modules/typescript/bin/tsc"), "-p", dir], { encoding: "utf8" });
  return tsc.status === 0 ? "" : tsc.stdout + tsc.stderr;
}
