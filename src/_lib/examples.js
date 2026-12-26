/**
 * Loads the comparisons in `src/examples/*.md`.
 *
 * Each file is front matter (title, data, expected HTML) followed by one fenced
 * block per tool. The site renders these files and `npm run verify` executes the
 * very same text, so a snippet cannot drift from the output printed under it.
 * `loose: true` compares only the visible markup, for examples where the template
 * versions need a <script> plus ids or data attributes to hook it up.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

export const EXAMPLES_DIR = join(import.meta.dirname, "../examples");

/** Every tool the site compares. `lang` picks the highlighter's rules. */
export const TOOLS = {
  jinja: { name: "Jinja", lane: "known", lang: "jinja", file: "page.html" },
  nunjucks: { name: "Nunjucks", lane: "known", lang: "nunjucks", file: "page.njk" },
  twig: { name: "Twig", lane: "known", lang: "twig", file: "page.html.twig" },
  liquid: { name: "Liquid", lane: "known", lang: "liquid", file: "page.liquid" },
  handlebars: { name: "Handlebars", lane: "known", lang: "handlebars", file: "page.hbs" },
  ejs: { name: "EJS", lane: "known", lang: "ejs", file: "page.ejs" },
  blade: { name: "Blade", lane: "known", lang: "blade", file: "page.blade.php" },
  vue: { name: "Vue", lane: "known", lang: "vue", file: "Page.vue" },
  svelte: { name: "Svelte", lane: "known", lang: "svelte", file: "Page.svelte" },
  astro: { name: "Astro", lane: "known", lang: "astro", file: "Page.astro" },
  react: { name: "React", lane: "react", lang: "jsx", file: "Page.jsx" },
  preact: { name: "Preact", lane: "beyond", lang: "jsx", file: "Page.jsx" },
  solid: { name: "Solid", lane: "beyond", lang: "jsx", file: "Page.jsx" },
  ssx: { name: "SSX (Lume)", lane: "beyond", lang: "jsx", file: "page.jsx" },
  hono: { name: "Hono", lane: "beyond", lang: "jsx", file: "page.jsx" },
  native: { name: "React Native", lane: "beyond", lang: "jsx", file: "Page.jsx" },
  motion: { name: "Motion Canvas", lane: "beyond", lang: "tsx", file: "scene.tsx" },
  // Shown on their own, not in the three-lane comparison.
  ink: { name: "Ink", lane: "none", lang: "jsx", file: "card.jsx" },
  three: { name: "React Three Fiber", lane: "none", lang: "jsx", file: "tin.jsx" },
  jinjax: { name: "JinjaX", lane: "none", lang: "jinja", file: "Page.jinja" },
  heex: { name: "HEEx", lane: "none", lang: "heex", file: "page.html.heex" },
  templ: { name: "templ", lane: "none", lang: "templ", file: "page.templ" },
  tdom: { name: "tdom", lane: "none", lang: "python", file: "page.py" },
  marko: { name: "Marko", lane: "none", lang: "marko", file: "page.marko" },
  tsrx: { name: "TSRX", lane: "none", lang: "tsrx", file: "Page.tsrx" },
};

export const TEMPLATE_TOOLS = ["jinja", "nunjucks", "twig", "liquid", "handlebars", "ejs", "blade"];
export const FRAMEWORK_TOOLS = ["vue", "svelte", "astro"];
export const BEYOND_TOOLS = ["preact", "solid", "ssx", "hono", "native", "motion"];

const FENCE = /^```(\w+)([^\n]*)\n([\s\S]*?)\n```[ \t]*\n?((?:>[^\n]*(?:\n|$))*)/gm;

export function parseExample(id, source) {
  const [, frontMatter, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  const meta = parseYaml(frontMatter);
  const tools = {};
  for (const [, tool, info, code, quote] of body.matchAll(FENCE)) {
    if (!(tool in TOOLS)) throw new Error(`${id}: unknown tool "${tool}"`);
    const entry = (tools[tool] ??= { files: [], note: "", static: false });
    const flags = info.trim().split(/\s+/);
    const named = flags.find((flag) => flag.startsWith("file="))?.slice(5);
    const as = flags.find((flag) => flag.startsWith("as="))?.slice(3);
    entry.files.push({ name: named ?? TOOLS[tool].file, main: !named || flags.includes("main"), lang: as ?? (named?.endsWith(".js") ? "js" : TOOLS[tool].lang), code });
    if (flags.includes("static")) entry.static = true;
    const note = quote.replace(/^> ?/gm, "").replaceAll("\n", " ").trim();
    if (note) entry.note = note;
  }
  return { id, title: meta.title, data: meta.data ?? {}, expect: meta.expect, loose: Boolean(meta.loose), tools };
}

export function loadExample(id) {
  return parseExample(id, readFileSync(join(EXAMPLES_DIR, `${id}.md`), "utf8"));
}

export function loadAllExamples() {
  return readdirSync(EXAMPLES_DIR)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => loadExample(file.slice(0, -3)));
}
