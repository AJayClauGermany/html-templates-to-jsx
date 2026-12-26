---
title: What a compiler makes of one paragraph
---
```jinja static as=js
yield '<p class="tea">'
yield escape((undefined(name='name')
  if l_0_name is missing else l_0_name))
yield '</p>'
```
> Jinja writes Python. The tags end up as strings that are sent out one after another.

```nunjucks static as=js
output += "<p class=\"tea\">";
output += runtime.suppressValue(
  runtime.contextOrFrameLookup(
    context, frame, "name"),
  env.opts.autoescape);
output += "</p>";
```
> Nunjucks writes JavaScript that glues strings together.

```twig static as=js
yield "<p class=\"tea\">";
yield escape(context["name"] ?? null);
yield "</p>";
```
> Twig writes PHP (names shortened). The tags end up as strings that are sent out one after another.

```liquid static as=js
[
  { kind: "html", text: '<p class="tea">' },
  { kind: "output", value: "name" },
  { kind: "html", text: "</p>" },
]
```
> Liquid isn't compiled. It is read into a list like this (simplified) and walked through on each render.

```handlebars static as=js
"<p class=\"tea\">"
  + escapeExpression(lookupProperty(
      depth0, "name"))
  + "</p>"
```
> Handlebars writes JavaScript that adds strings together (names shortened).

```ejs static as=js
__append("<p class=\"tea\">")
__append(escapeFn( name ))
__append("</p>")
```
> EJS writes JavaScript that adds strings to one long string.

```blade static
<p class="tea"><?php echo e($name); ?></p>
```
> Blade only swaps its own syntax for PHP tags. The markup was never more than text around the code.

```vue static as=js
import { createElementBlock, toDisplayString }
  from "vue";

createElementBlock(
  "p",
  { class: "tea" },
  toDisplayString(_ctx.name)
)
```
> Tag, attributes, contents: Vue's compiler already writes nearly the same call for you.

```svelte static as=js
var root = $.from_html(
  `<p class="tea"> </p>`);

var p = root();
var text = $.only_child(p, true);
$.template_effect(
  () => $.set_text(text, $$props.name));
```
> Svelte writes instructions for the browser: build this paragraph, then keep its text up to date.

```astro static as=js
$$render`<p class="tea">${name}</p>`
```
> Astro writes a template string, with your values in the gaps.

```react static as=js
import { jsx } from "react/jsx-runtime";

jsx("p", {
  className: "tea",
  children: name,
})
```
> A function call: the tag's name, then one object with everything else.

```preact static as=js
import { jsx } from "preact/jsx-runtime";

jsx("p", {
  class: "tea",
  children: name,
})
```
> The same call. Only the import changed, and that import decides everything that follows.

```solid static as=js
import { insert, template }
  from "@solidjs/web";

var _tmpl$ = template(`<p class=tea>`);

var _el$ = _tmpl$();
insert(_el$, () => props.name);
```
> Solid has its own compiler. Same input, but it writes instructions for the browser, as Svelte does.

```ssx static as=js
import { jsx }
  from "@lumeland/ssx/jsx-runtime";

jsx("p", {
  class: "tea",
  children: name,
})
```
> The same call once more. This `jsx` leads to a string of HTML.
