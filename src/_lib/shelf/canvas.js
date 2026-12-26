// Turn each tag into a function that draws.
// Nothing is painted until the shelf is asked to.
const list = (children) => [children].flat(Infinity).filter(Boolean);

export function jsx(type, props) {
  if (typeof type === "function") return type(props);
  if (type === "tin") {
    return (canvas, x) => {
      canvas.fillStyle = props.color;
      canvas.fillRect(x, 40, 110, 130);
      canvas.fillRect(x + 8, 26, 94, 10);
      canvas.fillStyle = "white";
      canvas.fillRect(x, 84, 110, 40);
      canvas.fillStyle = "black";
      canvas.fillText(list(props.children).join(""), x + 55, 110, 100);
    };
  }
  return (canvas) => {
    canvas.fillRect(0, 170, 560, 12);
    list(props.children).forEach((draw, i) => draw(canvas, 24 + i * 134));
  };
}
