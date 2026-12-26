import { highlight, hostMode } from "../_lib/highlight.js";

/** A highlighted block. Yellow is code, white is markup. */
export function Code({ code, lang, label }) {
  const source = code.replace(/\n$/, "");
  return (
    <pre class={`code host-${hostMode(source, lang)}`} tabindex="0" aria-label={label}>
      <code>{{ __html: highlight(source, lang) }}</code>
    </pre>
  );
}

export const textOf = (node) => {
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object") return textOf(node.props?.children);
  return node == null || typeof node === "boolean" ? "" : String(node);
};

/** Fenced blocks in MDX arrive as <pre><code class="language-x">. */
export function Fence({ children }) {
  const lang = /language-(\w+)/.exec(children?.props?.className ?? children?.props?.class ?? "")?.[1] ?? "text";
  return (
    <div class="fence">
      <Code code={textOf(children)} lang={lang} />
    </div>
  );
}
