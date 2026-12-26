---
title: More than one hole
data: { tea: { name: Sencha, price: 8 } }
expect: |
  <article>
    <h2>Sencha</h2>
    <p>Fresh and grassy.</p>
    <footer>£8</footer>
  </article>
---
```jinja file=card.html
<article>
  <h2>{% block title %}{% endblock %}</h2>
  {% block body %}{% endblock %}
  <footer>
    {% block foot %}{% endblock %}
  </footer>
</article>
```
```jinja file=page.html main
{% extends "card.html" %}
{% block title %}{{ tea.name }}{% endblock %}
{% block body %}
  <p>Fresh and grassy.</p>
{% endblock %}
{% block foot %}£{{ tea.price }}{% endblock %}
```
> Blocks are named holes, but a page can extend only one parent.

```nunjucks file=card.njk
<article>
  <h2>{% block title %}{% endblock %}</h2>
  {% block body %}{% endblock %}
  <footer>
    {% block foot %}{% endblock %}
  </footer>
</article>
```
```nunjucks file=page.njk main
{% extends "card.njk" %}
{% block title %}{{ tea.name }}{% endblock %}
{% block body %}
  <p>Fresh and grassy.</p>
{% endblock %}
{% block foot %}£{{ tea.price }}{% endblock %}
```
> Blocks are named holes, but a page can extend only one parent.

```twig file=card.html.twig
<article>
  <h2>{% block title %}{% endblock %}</h2>
  {% block body %}{% endblock %}
  <footer>
    {% block foot %}{% endblock %}
  </footer>
</article>
```
```twig file=page.html.twig main
{% embed "card.html.twig" %}
  {% block title %}{{ tea.name }}{% endblock %}
  {% block body %}
    <p>Fresh and grassy.</p>
  {% endblock %}
  {% block foot %}£{{ tea.price }}{% endblock %}
{% endembed %}
```
> `embed` includes a template and fills its blocks on the spot, as often as you like. That's a component with several slots.

```liquid file=card.liquid
<article>
  <h2>{{ title }}</h2>
  {{ body }}
  <footer>{{ foot }}</footer>
</article>
```
```liquid file=page.liquid main
{% capture body %}
  <p>Fresh and grassy.</p>
{% endcapture %}
{% capture foot %}
  £{{ tea.price }}
{% endcapture %}
{% render "card",
  title: tea.name, body: body, foot: foot %}
```
> `capture` stores markup in a variable. JSX needs no such tag, because markup already is a value.

```handlebars file=card.hbs
<article>
  <h2>{{title}}</h2>
  {{> @partial-block }}
  <footer>{{foot}}</footer>
</article>
```
```handlebars file=page.hbs main
{{#> card title=tea.name
  foot=(concat "£" tea.price)}}
  <p>Fresh and grassy.</p>
{{/card}}
```
```handlebars file=helpers.js
Handlebars.registerHelper(
  "concat", (a, b) => a + b
);
```
> One block of markup, plus plain values as arguments.

```ejs file=card.ejs
<article>
  <h2><%= title %></h2>
  <%- body %>
  <footer><%= foot %></footer>
</article>
```
```ejs file=page.ejs main
<%- include("card", {
  title: tea.name,
  body: "<p>Fresh and grassy.</p>",
  foot: "£" + tea.price,
}) %>
```
> The markup travels as a string, and the card has to print it unescaped. In JSX markup is a value of its own, so it needs neither.

```blade file=components/card.blade.php
@props(["title"])

<article>
  <h2>{{ $title }}</h2>
  {{ $slot }}
  <footer>{{ $foot }}</footer>
</article>
```
```blade file=page.blade.php main
<x-card :title="$tea->name">
  <p>Fresh and grassy.</p>
  <x-slot:foot>
    £{{ $tea->price }}
  </x-slot:foot>
</x-card>
```
> A named slot becomes an ordinary prop.

```vue file=Card.vue
<template>
  <article>
    <h2><slot name="title" /></h2>
    <slot />
    <footer><slot name="foot" /></footer>
  </article>
</template>
```
```vue file=Page.vue main
<script setup>
import Card from "./Card.vue";
defineProps(["tea"]);
</script>

<template>
  <Card>
    <template #title>{{ tea.name }}</template>
    <p>Fresh and grassy.</p>
    <template #foot>
      £{{ tea.price }}
    </template>
  </Card>
</template>
```
> A named slot becomes an ordinary prop.

```svelte file=Card.svelte
<script>
  let { title, foot, children } = $props();
</script>

<article>
  <h2>{title}</h2>
  {@render children()}
  <footer>{@render foot()}</footer>
</article>
```
```svelte file=Page.svelte main
<script>
  import Card from "./Card.svelte";
  let { tea } = $props();
</script>

<Card title={tea.name}>
  <p>Fresh and grassy.</p>
  {#snippet foot()}£{tea.price}{/snippet}
</Card>
```
> A snippet is markup passed as a prop. JSX needs no special block for it.

```astro file=Card.astro
<article>
  <h2><slot name="title" /></h2>
  <slot />
  <footer><slot name="foot" /></footer>
</article>
```
```astro file=Page.astro main
---
import Card from "./Card.astro";
const { tea } = Astro.props;
---
<Card>
  <Fragment slot="title">{tea.name}</Fragment>
  <p>Fresh and grassy.</p>
  <Fragment slot="foot">
    £{tea.price}
  </Fragment>
</Card>
```
> A named slot becomes an ordinary prop.

```react
function Card({ title, foot, children }) {
  return (
    <article>
      <h2>{title}</h2>
      {children}
      <footer>{foot}</footer>
    </article>
  );
}

export default function Page({ tea }) {
  return (
    <Card title={tea.name}
      foot={<>£{tea.price}</>}>
      <p>Fresh and grassy.</p>
    </Card>
  );
}
```
> Markup is a value, so it can be passed in any prop. `children` is just the prop with the convenient spelling.

```preact
function Card({ title, foot, children }) {
  return (
    <article>
      <h2>{title}</h2>
      {children}
      <footer>{foot}</footer>
    </article>
  );
}

export default function Page({ tea }) {
  return (
    <Card title={tea.name}
      foot={<>£{tea.price}</>}>
      <p>Fresh and grassy.</p>
    </Card>
  );
}
```
> No difference.

```solid
function Card(props) {
  return (
    <article>
      <h2>{props.title}</h2>
      {props.children}
      <footer>{props.foot}</footer>
    </article>
  );
}

export default function Page(props) {
  return (
    <Card title={props.tea.name}
      foot={<>£{props.tea.price}</>}>
      <p>Fresh and grassy.</p>
    </Card>
  );
}
```
> Same shape, reading from `props`.

```ssx
function Card({ title, foot, children }) {
  return (
    <article>
      <h2>{title}</h2>
      {children}
      <footer>{foot}</footer>
    </article>
  );
}

export default function Page({ tea }) {
  return (
    <Card title={tea.name}
      foot={<>£{tea.price}</>}>
      <p>Fresh and grassy.</p>
    </Card>
  );
}
```
> No difference.
