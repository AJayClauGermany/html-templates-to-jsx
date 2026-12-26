import { FRAMEWORK_TOOLS, TEMPLATE_TOOLS } from "../_lib/examples.js";
import { ToolPicker } from "../_components/compare.jsx";

// Runs before first paint so that the reader's language never flashes in late.
const restoreChoice = `for(const l of["known","beyond"])try{const v=localStorage.getItem("jsx:"+l);if(v)document.documentElement.dataset[l]=v}catch{}`;

const LINKS = [
  ["/#lessons", "Lessons"],
  ["/cheat-sheet/", "Cheat sheet"],
  ["/playground/", "Playground"],
  ["/who-uses-jsx/", "Who uses JSX"],
  ["/further-reading/", "Further reading"],
];

export default ({ title, site, children, url, bodyClass }, filters) => (
  <>
    {{ __html: "<!doctype html>" }}
    <html lang="en" data-known="jinja" data-beyond="solid">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{url === "/" ? site.name : `${title} | ${site.name}`}</title>
        <script>{{ __html: restoreChoice }}</script>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="stylesheet" href="/search/ui.css" />
        <link rel="stylesheet" href="/styles/site.css" />
        <noscript>
          <style>{{ __html: ".panel.panel{display:block}.panel-name.panel-name{display:block}.picker,.search{display:none!important}" }}</style>
        </noscript>
        <script type="module" src="/islands/site.js"></script>
        <script type="module" src="/search/ui.js"></script>
      </head>
      <body class={bodyClass}>
        <a class="skip" href="#content">Skip to content</a>
        <header class="masthead">
          <a class="brand" href="/">{site.name}</a>
          <nav aria-label="Main">
            {LINKS.map(([href, text]) => <a href={href} aria-current={href === url && "page"}>{text}</a>)}
          </nav>
          <div class="search">
            <pagefind-config bundle-path={filters.url("/pagefind/")} base-url={filters.url("/")}></pagefind-config>
            <pagefind-modal-trigger></pagefind-modal-trigger>
          </div>
          <ToolPicker lane="known" label="Translate from" tools={[...TEMPLATE_TOOLS, ...FRAMEWORK_TOOLS]} />
        </header>
        {children}
        <footer class="colophon">
          <p>
            Built with <a href="https://lume.land/">Lume</a>, so these pages are JSX and MDX themselves.{" "}
            <a href={site.repo}>Read the source</a>.
          </p>
        </footer>
        <pagefind-modal></pagefind-modal>
      </body>
    </html>
  </>
);
