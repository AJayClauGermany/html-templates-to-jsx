class Raw extends String {}

const escape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

function print(child) {
  if (child == null || typeof child === "boolean") return "";
  if (Array.isArray(child)) return child.map(print).join("");
  return child instanceof Raw ? child : escape(String(child));
}

const VOID = ["br", "hr", "img", "input", "link", "meta"];

export function jsx(type, { children, ...attributes }) {
  // A component: call it with everything it was given.
  if (typeof type === "function") return type({ children, ...attributes });

  let html = `<${type}`;
  for (const [name, value] of Object.entries(attributes)) {
    if (value === true) html += ` ${name}`;
    else if (value != null && value !== false) html += ` ${name}="${escape(String(value))}"`;
  }
  if (VOID.includes(type)) return new Raw(`${html}>`);
  return new Raw(`${html}>${print(children)}</${type}>`);
}

export const jsxs = jsx;
export const Fragment = ({ children }) => new Raw(print(children));
