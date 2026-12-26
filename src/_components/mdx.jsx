import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Compare, Example } from "./compare.jsx";
import { Code, Fence, textOf } from "./code.jsx";

/** The JavaScript a lesson leans on, for readers who mostly write templates. */
function JavaScript({ title, children }) {
  return (
    <details class="javascript" open>
      <summary>JavaScript you need: {title}</summary>
      <div>{children}</div>
    </details>
  );
}

function Pitfall({ children }) {
  return (
    <aside class="pitfall">
      <p class="pitfall-label">Easy to trip over</p>
      {children}
    </aside>
  );
}

/** An editor for JSX, holding the fenced block inside it. Before its script loads it is an ordinary code block. */
function Try({ children, view = "result", caption }) {
  const source = textOf(children).trim();
  return (
    <figure class="try wide" data-pagefind-ignore>
      {caption && <figcaption>{caption}</figcaption>}
      <div data-island="live-jsx" data-code={source} data-view={view}>
        <Code code={source} lang="jsx" />
      </div>
      <script type="module" src="/islands/live-jsx.js"></script>
    </figure>
  );
}

function Island({ name, children }) {
  return (
    <div class="wide" data-pagefind-ignore>
      <div data-island={name}>
        <p class="loading">{children ?? "This figure needs JavaScript."}</p>
      </div>
      <script type="module" src={`/islands/${name}.js`}></script>
    </div>
  );
}

/** Prints a file from `_lib`, so that code shown as "the whole thing" really is. */
function Source({ file }) {
  return (
    <div class="fence">
      <p class="file-name">{file.split("/").at(-1)}</p>
      <Code code={readFileSync(join(import.meta.dirname, "../_lib", file), "utf8")} lang="js" />
    </div>
  );
}

/** Tables scroll inside their own box on narrow screens. */
function Table({ children }) {
  return <div class="scroll" tabindex="0"><table>{children}</table></div>;
}

export const mdxComponents = { Compare, Example, Code, JavaScript, Pitfall, Source, Try, Island, pre: Fence, table: Table };
