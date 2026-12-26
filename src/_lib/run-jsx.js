/** Compile and run JSX typed into an editor on the page. It only ever runs the reader's own code. */
import { transform } from "sucrase";

const isModule = (code) => /^\s*export default/m.test(code);
const asModule = (code) => (isModule(code) ? code : `export default () => (${code}\n)`);

/** The JavaScript a JSX compiler writes, tidied so it can sit next to its source. */
export function compile(code) {
  const { code: output } = transform(isModule(code) ? code : `(${code}\n)`, {
    transforms: ["jsx"],
    jsxRuntime: "automatic",
    production: true,
  });
  const [, imports, body] = /^((?:import [^;]*;)*)([\s\S]*)$/.exec(output);
  const tidy = body
    .replace(/_jsxs?\b/g, "jsx")
    .replace(/_Fragment\b/g, "Fragment")
    .replace(/jsx\('([\w-]+)'/g, 'jsx("$1"')
    .replace(/,\s*}/g, " }")
    .replace(/[ \t]+([)\]])/g, "$1")
    .replace(/([^\s,[(])\n(\s*), /g, "$1,\n$2")
    .replace(/{ +/g, "{ ")
    .replace(/[ \t]+$/gm, "")
    .replace(/^\(([\s\S]*?)\s*\)$/, "$1");
  return (imports ? `import { jsx${imports.includes("_Fragment") ? ", Fragment" : ""} } from "react/jsx-runtime";\n\n` : "") + tidy.trim();
}

/** Run the code against a JSX runtime and return its default export. */
export function evaluate(code, modules) {
  const { code: output } = transform(asModule(code), {
    transforms: ["jsx", "imports"],
    jsxRuntime: "automatic",
    production: true,
  });
  const exports = {};
  const require = (name) => {
    if (name in modules) return modules[name];
    throw new Error(`This editor can't import "${name}". It has ${Object.keys(modules).filter((key) => !key.includes("jsx-runtime")).join(", ")}.`);
  };
  new Function("exports", "require", output)(exports, require);
  return exports.default;
}

const nameOf = (type) => (typeof type === "string" ? JSON.stringify(type) : type?.displayName ?? type?.name ?? "Component");

/** Print an element tree the way you'd write it as an object literal. */
export function printElement(value, indent = "") {
  const deeper = `${indent}  `;
  const wrap = (open, parts, close) => {
    const flat = `${open} ${parts.join(", ")} ${close}`;
    if (!parts.length) return open + close;
    if (flat.length + indent.length < 46 && !flat.includes("\n")) return open === "[" ? `[${parts.join(", ")}]` : flat;
    return `${open}\n${parts.map((part) => deeper + part).join(",\n")}\n${indent}${close}`;
  };
  if (Array.isArray(value)) return wrap("[", value.map((item) => printElement(item, deeper)), "]");
  if (typeof value === "function") return value.name ? `ƒ ${value.name}` : "ƒ";
  if (value && typeof value === "object") {
    if ("type" in value && "props" in value) {
      const parts = [`type: ${nameOf(value.type)}`];
      if (value.key !== undefined) parts.push(`key: ${JSON.stringify(value.key)}`);
      parts.push(`props: ${printElement(value.props, deeper)}`);
      return wrap("{", parts, "}");
    }
    const entries = Object.entries(value).map(([key, item]) => {
      const name = /^[\w$]+$/.test(key) ? key : JSON.stringify(key);
      return `${name}: ${printElement(item, deeper)}`;
    });
    return wrap("{", entries, "}");
  }
  return value === undefined ? "undefined" : JSON.stringify(value);
}

/** The smallest possible runtime: `jsx` just returns what it was given. */
export function Fragment() {}
export const objectRuntime = {
  Fragment,
  jsx: (type, props, key) => ({ type, key, props }),
  jsxs: (type, props, key) => ({ type, key, props }),
};

const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Indented HTML for DOM nodes. */
export function printHtml(nodes, indent = "") {
  return [...nodes]
    .map((node) => {
      if (node.nodeType === 3) return indent + escape(node.textContent);
      if (node.nodeType !== 1) return "";
      const tag = node.localName;
      const attrs = [...node.attributes].map(({ name, value }) => (value === "" ? ` ${name}` : ` ${name}="${value.replaceAll('"', "&quot;")}"`)).join("");
      if (VOID.has(tag)) return `${indent}<${tag}${attrs}>`;
      const children = [...node.childNodes].filter((child) => child.nodeType !== 3 || child.textContent);
      if (children.every((child) => child.nodeType === 3)) return `${indent}<${tag}${attrs}>${escape(node.textContent)}</${tag}>`;
      return `${indent}<${tag}${attrs}>\n${printHtml(children, `${indent}  `)}\n${indent}</${tag}>`;
    })
    .filter(Boolean)
    .join("\n");
}
