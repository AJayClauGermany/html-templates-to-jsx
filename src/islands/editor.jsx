/** @jsxImportSource preact */
import { useId } from "preact/hooks";
import { highlight, hostMode } from "../_lib/highlight.js";

export function Highlighted({ code, lang }) {
  return (
    <pre class={`code host-${hostMode(code, lang)}`} tabIndex={0}>
      <code dangerouslySetInnerHTML={{ __html: highlight(code, lang) }} />
    </pre>
  );
}

/** A transparent <textarea> laid over highlighted code. */
export function Editor({ code, onChange, original, label }) {
  const id = useId();
  return (
    <div>
      <div class="live-head">
        <p><label for={id}>{label}</label></p>
        {code !== original && <button class="action" onClick={() => onChange(original)}>Undo my edits</button>}
      </div>
      <div class="editor">
        <pre class={`code host-${hostMode(code, "jsx")}`} aria-hidden="true">
          <code dangerouslySetInnerHTML={{ __html: highlight(code, "jsx") }} />
        </pre>
        <textarea
          id={id}
          value={code}
          onInput={(event) => onChange(event.currentTarget.value)}
          spellcheck={false}
          autocapitalize="off"
          autocomplete="off"
        />
      </div>
    </div>
  );
}

export function Tabs({ label, options, value, onChange }) {
  return (
    <div class="tabs" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
