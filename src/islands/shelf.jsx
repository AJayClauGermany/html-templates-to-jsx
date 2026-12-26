/** @jsxImportSource preact */
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import * as canvasRuntime from "../_lib/shelf/canvas.js";
import * as htmlRuntime from "../_lib/shelf/html.js";
import * as objectsRuntime from "../_lib/shelf/objects.js";
import * as terminalRuntime from "../_lib/shelf/terminal.js";
import { evaluate, printElement } from "../_lib/run-jsx.js";
import { Editor, Highlighted, Tabs } from "./editor.jsx";

const ORIGINAL = `<shelf>
  <tin color="seagreen">Sencha</tin>
  <tin color="firebrick">Assam</tin>
  {["Chai", "Rooibos"].map((name) => (
    <tin color="darkorange">{name}</tin>
  ))}
</shelf>`;

const RUNTIMES = { objects: objectsRuntime, html: htmlRuntime, terminal: terminalRuntime, canvas: canvasRuntime };
const NAMES = [["canvas", "Canvas"], ["terminal", "Terminal"], ["html", "HTML string"], ["objects", "Objects"]];

function run(code, name) {
  const { jsx } = RUNTIMES[name];
  return evaluate(code, { "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: ({ children }) => children } })();
}

function Canvas({ draw }) {
  const ref = useRef(null);
  useEffect(() => {
    const context = ref.current.getContext("2d");
    context.reset();
    context.scale(2, 2);
    context.fillStyle = getComputedStyle(ref.current).color;
    context.font = "18px system-ui, sans-serif";
    context.textAlign = "center";
    draw(context);
  });
  return <canvas class="shelf-canvas" ref={ref} width={1120} height={400} role="img" aria-label="Tea tins standing on a shelf" />;
}

function Output({ code, name }) {
  try {
    const value = run(code, name);
    if (name === "canvas") return typeof value === "function" ? <Canvas draw={value} /> : <p class="live-error">Start with a shelf.</p>;
    return <Highlighted code={name === "objects" ? printElement(value) : String(value)} lang={{ objects: "js", html: "html", terminal: "text" }[name]} />;
  } catch (error) {
    return <p class="live-error" role="status">{error.message}</p>;
  }
}

function Shelf() {
  const [code, setCode] = useState(ORIGINAL);
  const [name, setName] = useState("canvas");
  return (
    <div class="live">
      <Editor code={code} original={ORIGINAL} onChange={setCode} label="JSX (edit me)" />
      <div class="live-out">
        <div class="live-head">
          <Tabs label="Runtime" options={NAMES} value={name} onChange={setName} />
        </div>
        <div class="live-body"><Output code={code} name={name} /></div>
      </div>
    </div>
  );
}

const host = document.querySelector('[data-island="shelf"]');
host.replaceChildren();
render(<Shelf />, host);
