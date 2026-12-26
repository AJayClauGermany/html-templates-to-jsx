// Turn each tag into a string of HTML.
const text = (children) => [children].flat(Infinity).filter(Boolean).join("");

export function jsx(type, props) {
  if (typeof type === "function") return type(props);
  if (type === "shelf") {
    return `<ul class="shelf">\n${text(props.children)}</ul>`;
  }
  const { color, children } = props;
  return `  <li style="color: ${color}">${text(children)}</li>\n`;
}
