---
title: Filters and variables
data: { teas: [{ name: sencha, price: 8 }, { name: assam, price: 6.5 }] }
expect: |
  <p>SENCHA, ASSAM</p>
  <p>Total: 14.50</p>
---
```jinja
{% set total = teas | sum("price") %}
<p>
  {{ teas | map(attribute="name")
          | join(", ") | upper }}
</p>
<p>Total: {{ "%.2f" | format(total) }}</p>
```
> Jinja's `map(attribute=…)` is JavaScript's `.map()` under the same name.

```nunjucks
{% set total = teas | sum("price") %}
<p>{{ teas | join(", ", "name") | upper }}</p>
<p>Total: {{ total.toFixed(2) }}</p>
```
> Nunjucks runs on JavaScript, so you can already call methods like `toFixed`.

```twig
{% set total = teas|reduce(
  (sum, t) => sum + t.price, 0) %}
<p>
  {{ teas|map(t => t.name)
         |join(", ")|upper }}
</p>
<p>Total: {{ total|number_format(2) }}</p>
```
> Twig has arrow functions, so `map` and `reduce` look almost the same in JavaScript.

```liquid
{% assign total = 0 %}
{% for tea in teas %}
  {% assign total = total | plus: tea.price %}
{% endfor %}
<p>
  {{ teas | map: "name"
          | join: ", " | upcase }}
</p>
<p>Total: {{ total }}0</p>
```
> Liquid has no plain number formatting, so this one cheats with a trailing `0`. Shopify's `money` filter is the usual answer.

```handlebars file=page.hbs main
<p>{{names teas}}</p>
<p>Total: {{total teas}}</p>
```
```handlebars file=helpers.js
Handlebars.registerHelper("names", (teas) =>
  teas.map((t) => t.name).join(", ")
    .toUpperCase());
Handlebars.registerHelper("total", (teas) =>
  teas.reduce((sum, t) => sum + t.price, 0)
    .toFixed(2));
```
> You already write the JavaScript. In JSX it moves next to the markup that uses it.

```ejs
<%
  const names = teas.map((t) => t.name);
  const total = teas.reduce(
    (sum, t) => sum + t.price, 0);
%>
<p><%= names.join(", ").toUpperCase() %></p>
<p>Total: <%= total.toFixed(2) %></p>
```
> Line for line what you write in JSX. It only moves out of the hole, above the `return`.

```blade
@php
  $names = $teas->pluck("name")->join(", ");
  $total = $teas->sum("price");
@endphp
<p>{{ strtoupper($names) }}</p>
<p>Total: {{ number_format($total, 2) }}</p>
```
> Laravel's collections chain like JavaScript arrays. `pluck` is a `map` that picks one property.

```vue
<script setup>
const { teas } = defineProps(["teas"]);

const names = teas.map((t) => t.name);
const total = teas.reduce(
  (sum, t) => sum + t.price, 0);
</script>

<template>
  <p>{{ names.join(", ").toUpperCase() }}</p>
  <p>Total: {{ total.toFixed(2) }}</p>
</template>
```
> Vue 3 removed filters for the same reason JSX never had them: functions already do the job. If `teas` can change, wrap these in `computed`.

```svelte
<script>
  let { teas } = $props();

  let names = $derived(
    teas.map((t) => t.name));
  let total = $derived(
    teas.reduce(
      (sum, t) => sum + t.price, 0));
</script>

<p>{names.join(", ").toUpperCase()}</p>
<p>Total: {total.toFixed(2)}</p>
```
> `$derived` marks a value to recompute. React recomputes everything on each render, so it needs no marker.

```astro
---
const { teas } = Astro.props;
const names = teas.map((t) => t.name);
const total = teas.reduce(
  (sum, t) => sum + t.price, 0);
---
<p>{names.join(", ").toUpperCase()}</p>
<p>Total: {total.toFixed(2)}</p>
```
> Everything between the `---` lines corresponds to the function body above `return`.

```react
export default function Order({ teas }) {
  const names = teas.map((t) => t.name);
  const total = teas.reduce(
    (sum, t) => sum + t.price, 0);

  return (
    <>
      <p>{names.join(", ").toUpperCase()}</p>
      <p>Total: {total.toFixed(2)}</p>
    </>
  );
}
```
> `{% set %}` becomes `const`, above the `return`. A filter becomes a method or function call.

```preact
export default function Order({ teas }) {
  const names = teas.map((t) => t.name);
  const total = teas.reduce(
    (sum, t) => sum + t.price, 0);

  return (
    <>
      <p>{names.join(", ").toUpperCase()}</p>
      <p>Total: {total.toFixed(2)}</p>
    </>
  );
}
```
> No difference.

```solid
export default function Order(props) {
  const names = () =>
    props.teas.map((t) => t.name);
  const total = () => props.teas.reduce(
    (sum, t) => sum + t.price, 0);

  return (
    <>
      <p>
        {names().join(", ").toUpperCase()}
      </p>
      <p>Total: {total().toFixed(2)}</p>
    </>
  );
}
```
> The body runs only once, so a derived value is a small *function* that Solid can call again.

```ssx
export default function Order({ teas }) {
  const names = teas.map((t) => t.name);
  const total = teas.reduce(
    (sum, t) => sum + t.price, 0);

  return (
    <>
      <p>{names.join(", ").toUpperCase()}</p>
      <p>Total: {total.toFixed(2)}</p>
    </>
  );
}
```
> No difference. Lume also hands your registered filters to pages as `helpers`, the second argument.
