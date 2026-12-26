import { Code } from "./_components/code.jsx";
import { ToolPicker } from "./_components/compare.jsx";
import { FRAMEWORK_TOOLS, TEMPLATE_TOOLS, TOOLS } from "./_lib/examples.js";

export const layout = "page.jsx";
export const title = "Cheat sheet";
export const summary = "What you'd write in your template language, and what to write in JSX. The JSX column uses React's names.";

const known = [...TEMPLATE_TOOLS, ...FRAMEWORK_TOOLS];
const withCode = (text) => text.replaceAll("<", "&lt;").replace(/`([^`]+)`/g, "<code>$1</code>");

function Row({ name, lesson, jsx, jsxNote, known: versions, notes = {} }) {
  const entries = Object.entries(versions);
  return (
    <div class="sheet-row">
      <h3><a href={`/lessons/${lesson}/`}>{name}</a></h3>
      <div>
        {known.map((tool) => {
          const found = entries.find(([tools]) => tools.split(",").includes(tool));
          if (!found) throw new Error(`Cheat sheet: "${name}" has no version for ${tool}`);
          return (
            <div class="cell" data-tool={tool}>
              <Code code={found[1]} lang={TOOLS[tool].lang} label={TOOLS[tool].name} />
              {notes[tool] && <p>{{ __html: withCode(notes[tool]) }}</p>}
            </div>
          );
        })}
      </div>
      <div>
        <Code code={jsx} lang="jsx" label="JSX" />
        {jsxNote && <p>{{ __html: withCode(jsxNote) }}</p>}
      </div>
    </div>
  );
}

export default ({ cheatsheet }) => (
  <div class="wide">
    <ToolPicker lane="known" label="Translate from" tools={known} />
    {cheatsheet.map(({ group, rows }) => (
      <>
        <h2>{group}</h2>
        <div class="sheet">{rows.map(Row)}</div>
      </>
    ))}
  </div>
);
