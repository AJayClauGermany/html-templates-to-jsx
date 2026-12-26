import { log } from "@lumeland/core/utils/log.ts";
import lume from "@lumeland/lume";
import basePath from "@lumeland/plugin-base-path";
import checkUrls from "@lumeland/plugin-check-urls";
import esbuild from "@lumeland/plugin-esbuild";
import googleFonts from "@lumeland/plugin-google-fonts";
import jsx from "@lumeland/plugin-jsx";
import lightningCss from "@lumeland/plugin-lightningcss";
import mdx from "@lumeland/plugin-mdx";
import metas from "@lumeland/plugin-metas";
import pagefind from "@lumeland/plugin-pagefind";
import sitemap from "@lumeland/plugin-sitemap";
import toc from "@lumeland/plugin-toc";

import { mdxComponents } from "./src/_components/mdx.jsx";
import { extensionlessPackages, solidJsx } from "./src/_lib/esbuild-plugins.js";

// The address the site is published at. A path such as https://example.com/docs/ works too.
const siteUrl = process.env.SITE_URL;
const serving = process.argv.includes("-s") || process.argv.includes("--serve");

const site = lume({
  src: "./src",
  location: new URL(siteUrl ?? "http://localhost:3000/"),
});

site.ignore("examples");

// Lessons are MDX, layouts and pages are JSX. Both render with SSX at build time.
site.use(jsx());
site.use(mdx({ components: mdxComponents }));

// The interactive parts are bundled for the browser. Each island names its own JSX runtime
// in a `@jsxImportSource` comment: most use Preact, one page runs React and Solid as well.
site.add("islands/site.js");
site.add("islands/live-jsx.jsx");
site.add("islands/shelf.jsx");
site.add("islands/rerender.jsx");
site.use(esbuild({
  options: {
    plugins: [solidJsx(), extensionlessPackages()],
    define: { "process.env.NODE_ENV": '"production"' },
  },
}));

site.add("icon.svg");
site.add("styles/site.css");
site.use(googleFonts({
  fonts:
    "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400..700&family=Atkinson+Hyperlegible+Next:ital,wght@0,400..800;1,400..800&display=swap",
  cssFile: "styles/site.css",
  placeholder: "/* google-fonts */",
  subsets: ["latin", "latin-ext", "[2]", "[3]"],
}));
site.use(lightningCss());

site.use(toc({ anchor: false }));
site.use(metas());
if (siteUrl) site.use(sitemap());
// Before the base path is added, because the checker looks for files as if there were none.
site.use(checkUrls({ anchors: true, throw: !serving }));
site.use(basePath());
site.use(pagefind({
  componentUI: { cssFile: "search/ui.css", jsFile: "search/ui.js" },
}));

// Lume prints build errors but still exits with 0, so a deploy would go ahead with a broken site.
// Report failure unless the build gets past everything above, the link check included.
if (!serving) {
  process.exitCode = 1;
  site.addEventListener("afterBuild", () => {
    process.exitCode = log.hasErrors ? 1 : 0;
  });
}

export default site;
