# HTML templates to JSX

A course and reference for people who know HTML templates (Jinja, Nunjucks, Twig, Liquid, Handlebars, EJS, Blade, Vue, Svelte, Astro) and want to read and write JSX.

Most lessons compare three columns: the tool you know, React, and another tool that uses JSX (Solid, Preact, SSX, React Native, Motion Canvas). That way you see which parts belong to JSX and which belong to React.

## Run it

You need Node 24 or later.

```bash
npm install
```

```bash
npm run serve
```

The site is then at http://localhost:3000. `npm run build` writes it to `_site`, and fails if a page breaks or an internal link leads nowhere.

Every push to `main` publishes the site to GitHub Pages (`.github/workflows/pages.yml`). This needs **Settings → Pages → Source** set to **GitHub Actions**.

To publish it somewhere else, set `SITE_URL` to its address while building. An address with a path, such as `https://example.com/learn/`, works too:

```bash
SITE_URL=https://example.com/learn/ npm run build
```

## Check the examples

```bash
npm run verify
```

This renders every compared snippet with its own engine and checks that they all produce the same HTML. Motion Canvas draws no HTML, so its snippets are type-checked instead, and React Native runs through `react-native-web`.

Some engines aren't written in JavaScript. Without them the check still runs, and tells you what it skipped.

| Snippets | Need |
| --- | --- |
| Jinja, JinjaX | Python 3.11 or later, and `pip install jinja2 jinjax` |
| Twig, Blade | PHP 8.3 or later with Composer, and `composer install -d verify/php` |

Snippets marked `static` are shown without being run: compiler output, React Three Fiber, HEEx, templ and tdom.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/lessons/*.mdx` | The lessons. Their order is in `src/_data/course.yml` |
| `src/examples/*.md` | The compared snippets, one file per comparison |
| `src/_data/cheatsheet.yml` | The cheat sheet |
| `src/islands/` | The interactive parts, bundled with esbuild |
| `src/_lib/highlight.js` | The highlighter: yellow is code, white is markup |
| `verify/` | The example checker |

## Add a comparison

Create `src/examples/name.md`. The front matter holds the title, the data the snippets receive and the HTML they should all produce. Then add a fenced snippet for each tool, with the tool's name as the fence language, and a `>` note under it if it needs one. `src/examples/loops.md` is a good one to copy.

Show it in a lesson with `<Compare example="name" />`, and run `npm run verify`.
