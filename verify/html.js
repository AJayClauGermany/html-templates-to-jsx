import { parseHTML } from "linkedom";

const styleOf = (value) => value.replace(/\s*([:;])\s*/g, "$1").replace(/;$/, "");

/** Reduce HTML to the parts a reader would call "the output". */
export function normalize(html, { loose = false } = {}) {
  const { document } = parseHTML(`<!doctype html><html><body>${html.replace(/<!doctype[^>]*>/i, "")}</body></html>`);
  if (loose) document.querySelectorAll("script").forEach((script) => script.remove());
  const ignored = loose ? /^(id$|data-)/ : /^(_hk|data-hk|data-astro)/;
  const print = (node) => {
    if (node.nodeType === 3) return node.textContent.replace(/\s+/g, " ").replaceAll("&", "&amp;").replaceAll("<", "&lt;");
    if (node.nodeType !== 1) return "";
    const attrs = [...node.attributes]
      .filter(({ name }) => !ignored.test(name))
      .map(({ name, value }) => ` ${name}="${name === "style" ? styleOf(value) : value.trim()}"`)
      .sort()
      .join("");
    const tag = node.localName;
    return `<${tag}${attrs}>${[...node.childNodes].map(print).join("")}</${tag}>`;
  };
  return [...document.body.childNodes].map(print).join("").replace(/\s+/g, " ").replace(/\s*(<[^>]*>)\s*/g, "$1").trim();
}
