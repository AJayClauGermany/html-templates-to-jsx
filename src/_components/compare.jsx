import { BEYOND_TOOLS, FRAMEWORK_TOOLS, loadExample, TEMPLATE_TOOLS, TOOLS } from "../_lib/examples.js";
import { Code } from "./code.jsx";

const inlineMarkdown = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

function Options({ tools }) {
  return tools.map((tool) => <option value={tool}>{TOOLS[tool].name}</option>);
}

/** The menu that picks a tool. Every one on the page (and the next page) stays in step. */
export function ToolPicker({ lane, label, tools }) {
  const has = (list) => list.filter((tool) => !tools || tools.includes(tool));
  return (
    <label class="picker">
      {label && <span>{label}</span>}
      <select data-lane={lane} autocomplete="off" aria-label={label ? undefined : "Your template language"}>
        {lane === "known"
          ? (
            <>
              <optgroup label="Template languages"><Options tools={has(TEMPLATE_TOOLS)} /></optgroup>
              <optgroup label="HTML-first frameworks"><Options tools={has(FRAMEWORK_TOOLS)} /></optgroup>
            </>
          )
          : <Options tools={has(BEYOND_TOOLS)} />}
      </select>
    </label>
  );
}

function Panel({ tool, example }) {
  const { files, note } = example.tools[tool];
  return (
    <div class="panel" data-tool={tool}>
      <p class="panel-name">{TOOLS[tool].name}</p>
      <div class="files">
        {files.map(({ name, code, lang }) => (
          <>
            {files.length > 1 && <p class="file-name">{name}</p>}
            <Code
              code={code}
              lang={lang}
              label={`${TOOLS[tool].name} code`}
            />
          </>
        ))}
      </div>
      {note && <p class="note">{{ __html: inlineMarkdown(note) }}</p>}
    </div>
  );
}

/** One concept in three lanes: what the reader knows, React, and somewhere else that uses JSX. */
export function Compare({ example: id, output = true }) {
  const example = loadExample(id);
  const available = Object.keys(example.tools);
  const known = available.filter((tool) => TOOLS[tool].lane === "known");
  const beyond = available.filter((tool) => TOOLS[tool].lane === "beyond");
  const lacks = [...TEMPLATE_TOOLS, ...FRAMEWORK_TOOLS, ...BEYOND_TOOLS].filter((tool) => !available.includes(tool));
  return (
    <figure class="compare wide" data-lacks={lacks.join(" ")} data-pagefind-ignore>
      <figcaption>{example.title}</figcaption>
      <div class="lanes">
        <section class="lane" aria-label="What you know">
          <div class="lane-head"><ToolPicker lane="known" label="You know" tools={known} /></div>
          {known.map((tool) => <Panel tool={tool} example={example} />)}
        </section>
        <section class="lane" aria-label="React">
          <div class="lane-head"><p class="lane-title">React</p></div>
          <Panel tool="react" example={example} />
        </section>
        <section class="lane" aria-label="Elsewhere">
          <div class="lane-head"><ToolPicker lane="beyond" label="Elsewhere" tools={beyond} /></div>
          {beyond.map((tool) => <Panel tool={tool} example={example} />)}
        </section>
      </div>
      {output && (
        <div class="output">
          <p>
            {example.loose ? "What they all put on the page (scripts and their hooks left out)" : "The HTML they all produce"}
          </p>
          <Code code={example.expect} lang="html" label="Resulting HTML" />
        </div>
      )}
    </figure>
  );
}

/** One tool's version of an example, on its own. */
export function Example({ example: id, tool, file }) {
  const { files } = loadExample(id).tools[tool];
  const shown = file ? files.filter(({ name }) => name === file) : files;
  return (
    <div class="fence">
      {shown.map(({ name, code, lang }) => (
        <>
          {(shown.length > 1 || file) && <p class="file-name">{name}</p>}
          <Code code={code} lang={lang} />
        </>
      ))}
    </div>
  );
}
