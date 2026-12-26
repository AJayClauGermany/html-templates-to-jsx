// Turn each tag into lines of text, and lay them side by side.
const list = (children) => [children].flat(Infinity).filter(Boolean);

export function jsx(type, props) {
  if (typeof type === "function") return type(props);
  if (type === "tin") {
    const name = ` ${list(props.children).join("")} `;
    const edge = "─".repeat(name.length);
    return { lines: [`╭${edge}╮`, `│${name}│`, `╰${edge}╯`] };
  }
  const tins = list(props.children);
  const rows = [0, 1, 2].map((row) => tins.map((tin) => tin.lines[row]).join(" "));
  return [...rows, "━".repeat(rows[0].length)].join("\n");
}
