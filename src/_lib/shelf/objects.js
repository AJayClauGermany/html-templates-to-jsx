// Keep whatever the tag said, and do nothing else.
export function jsx(type, props) {
  if (typeof type === "function") return type(props);
  return { type, props };
}
