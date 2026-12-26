/** @jsxImportSource preact */
import * as preact from "preact";
import * as hooks from "preact/hooks";
import * as runtime from "preact/jsx-runtime";
import { compile, evaluate, objectRuntime, printElement, printHtml } from "../_lib/run-jsx.js";
import { Editor, Highlighted, Tabs } from "./editor.jsx";

const { useEffect, useRef, useState } = hooks;

const live = {
  "react/jsx-runtime": runtime,
  react: { ...hooks, Fragment: preact.Fragment, createElement: preact.createElement },
};

// For the "Objects" view hooks only need to hand back their starting value.
const inert = {
  "react/jsx-runtime": objectRuntime,
  react: {
    Fragment: objectRuntime.Fragment,
    useState: (value) => [typeof value === "function" ? value() : value, () => {}],
    useRef: (current) => ({ current }),
    useEffect() {},
  },
};

const VIEWS = [["result", "Result"], ["html", "HTML"], ["compiled", "Compiled"], ["objects", "Objects"]];

function attempt(work) {
  try {
    return [work(), ""];
  } catch (error) {
    return ["", error.message];
  }
}

function LiveJsx({ original, startView }) {
  const [code, setCode] = useState(original);
  const [view, setView] = useState(startView);
  const [html, setHtml] = useState("");
  const [failure, setFailure] = useState("");
  const stage = useRef(null);

  // Render the reader's code into its own root, so that it can crash without taking the editor along.
  useEffect(() => {
    const mount = document.createElement("div");
    const update = () => setHtml(printHtml(mount.childNodes));
    const observer = new MutationObserver(update);
    try {
      const Component = evaluate(code, live);
      if (typeof Component !== "function") throw new Error("Export a component: export default function App() { … }");
      preact.render(<Component />, mount);
      stage.current.replaceChildren(mount);
      setFailure("");
      update();
      observer.observe(mount, { subtree: true, childList: true, characterData: true, attributes: true });
    } catch (error) {
      setFailure(error.message);
    }
    return () => {
      observer.disconnect();
      preact.render(null, mount);
    };
  }, [code]);

  const [text, problem] = attempt(() => {
    if (view === "compiled") return compile(code);
    if (view === "objects") return printElement(evaluate(code, inert)({}));
    return html;
  });
  const error = view === "result" || view === "html" ? failure : problem;

  return (
    <div class="live">
      <Editor code={code} original={original} onChange={setCode} label="JSX (edit me)" />
      <div class="live-out">
        <div class="live-head">
          <Tabs label="Show" options={VIEWS} value={view} onChange={setView} />
        </div>
        <div class="live-body">
          {error && <p class="live-error" role="status">{error}</p>}
          <div class="rendered" ref={stage} hidden={view !== "result" || Boolean(error)} />
          {view !== "result" && !error && <Highlighted code={text || " "} lang={view === "html" ? "html" : "js"} />}
        </div>
      </div>
    </div>
  );
}

for (const host of document.querySelectorAll('[data-island="live-jsx"]')) {
  host.replaceChildren();
  preact.render(<LiveJsx original={host.dataset.code} startView={host.dataset.view} />, host);
}
