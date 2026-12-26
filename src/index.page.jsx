import { ToolPicker } from "./_components/compare.jsx";
import { Code } from "./_components/code.jsx";
import { FRAMEWORK_TOOLS, loadExample, TEMPLATE_TOOLS, TOOLS } from "./_lib/examples.js";

export const layout = "base.jsx";
export const title = "Templates to JSX";
export const summary =
  "Learn JSX from the templates you already write. Compare Jinja, Nunjucks, Twig, Liquid, Handlebars, EJS, Blade, Vue, Svelte and Astro with React, Preact, Solid and more.";

const TOOLBOX = [
  ["/cheat-sheet/", "Cheat sheet", "Look up a tag or filter in your template language and copy the JSX."],
  ["/playground/", "Playground", "Type JSX and see the page, the HTML, the compiled calls and the objects."],
  ["/who-uses-jsx/", "Who uses JSX", "Web pages, but also PDFs, chat messages, terminals, videos and circuit boards."],
  ["/further-reading/", "Further reading", "The specifications, official docs and articles to go to next."],
];

export default ({ course, search }) => {
  const lessons = new Map(search.pages("lesson").map((page) => [page.basename, page]));
  const example = loadExample("first-look");
  let number = 1;
  return (
    <main id="content">
      <div class="hero">
        <h1>JSX is your template turned inside out</h1>
        <div>
          <p>
            You know how to put code into HTML. JSX puts HTML into code. This course starts from the
            templates you already write and gets you from one to the other, one idea at a time.
          </p>
          <a class="start" href="/lessons/inside-out/">Start with lesson 1</a>
        </div>
      </div>
      <div class="flip" data-pagefind-ignore>
        <div>
          <p>Markup, with <ToolPicker lane="known" label="" /> in the holes</p>
          {[...TEMPLATE_TOOLS, ...FRAMEWORK_TOOLS].map((tool) => (
            <div class="panel" data-tool={tool}>
              <Code code={example.tools[tool].files[0].code} lang={TOOLS[tool].lang} label={TOOLS[tool].name} />
            </div>
          ))}
        </div>
        <div>
          <p>JavaScript, with markup in the holes</p>
          <Code code={example.tools.react.files[0].code} lang="jsx" label="JSX" />
        </div>
      </div>
      <div class="home-body">
        <h2 id="lessons">{course.flatMap((part) => part.lessons).length} short lessons</h2>
        <div class="parts">
          {course.map((part) => {
            const start = number;
            number += part.lessons.length;
            return (
              <section>
                <div><h3>{part.title}</h3><p>{part.summary}</p></div>
                <ol start={start}>
                  {part.lessons.map((slug) => (
                    <li><a href={lessons.get(slug).url}>{lessons.get(slug).title}</a></li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
        <h2>Keep these open</h2>
        <div class="tools">
          {TOOLBOX.map(([href, name, text]) => <div><a href={href}>{name}</a><p>{text}</p></div>)}
        </div>
      </div>
    </main>
  );
};
