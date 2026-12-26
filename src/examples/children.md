---
title: A page layout
data: { tea: { name: Sencha } }
expect: |
  <header>Leaf &amp; Co</header>
  <main><h1>Sencha</h1></main>
---
```jinja file=layout.html
<header>Leaf &amp; Co</header>
<main>{% block content %}{% endblock %}</main>
```
```jinja file=page.html main
{% extends "layout.html" %}
{% block content %}
  <h1>{{ tea.name }}</h1>
{% endblock %}
```
> The page names its parent and fills in blocks. Control runs from child to parent.

```nunjucks file=layout.njk
<header>Leaf &amp; Co</header>
<main>{% block content %}{% endblock %}</main>
```
```nunjucks file=page.njk main
{% extends "layout.njk" %}
{% block content %}
  <h1>{{ tea.name }}</h1>
{% endblock %}
```
> The page names its parent and fills in blocks. Control runs from child to parent.

```twig file=layout.html.twig
<header>Leaf &amp; Co</header>
<main>{% block content %}{% endblock %}</main>
```
```twig file=page.html.twig main
{% extends "layout.html.twig" %}
{% block content %}
  <h1>{{ tea.name }}</h1>
{% endblock %}
```
> The page names its parent and fills in blocks. Control runs from child to parent.

```liquid file=layout.liquid
<header>Leaf &amp; Co</header>
<main>{{ content }}</main>
```
```liquid file=page.liquid main
{% capture content %}
  <h1>{{ tea.name }}</h1>
{% endcapture %}
{% render "layout", content: content %}
```
> In Shopify it is `content_for_layout`, in Jekyll `content`. Shown here by hand: the page's HTML is one more value.

```handlebars file=layout.hbs
<header>Leaf &amp; Co</header>
<main>{{> @partial-block }}</main>
```
```handlebars file=page.hbs main
{{#> layout}}
  <h1>{{tea.name}}</h1>
{{/layout}}
```
> A partial block. The page wraps itself in the layout, which is what JSX does.

```ejs file=top.ejs
<header>Leaf &amp; Co</header>
<main>
```
```ejs file=bottom.ejs
</main>
```
```ejs file=page.ejs main
<%- include("top") %>
  <h1><%= tea.name %></h1>
<%- include("bottom") %>
```
> EJS has no layouts, so `<main>` opens in one file and closes in another. JSX doesn't allow half a tag.

```blade file=components/layout.blade.php
<header>Leaf &amp; Co</header>
<main>{{ $slot }}</main>
```
```blade file=page.blade.php main
<x-layout>
  <h1>{{ $tea->name }}</h1>
</x-layout>
```
> The page wraps itself in the layout, as in JSX, and `$slot` is `children`. Older projects use `@extends` and `@section`.

```vue file=Layout.vue
<template>
  <header>Leaf &amp; Co</header>
  <main><slot /></main>
</template>
```
```vue file=Page.vue main
<script setup>
import Layout from "./Layout.vue";
defineProps(["tea"]);
</script>

<template>
  <Layout>
    <h1>{{ tea.name }}</h1>
  </Layout>
</template>
```
> `<slot />` and `{children}` do the same job.

```svelte file=Layout.svelte
<script>
  let { children } = $props();
</script>

<header>Leaf &amp; Co</header>
<main>{@render children()}</main>
```
```svelte file=Page.svelte main
<script>
  import Layout from "./Layout.svelte";
  let { tea } = $props();
</script>

<Layout>
  <h1>{tea.name}</h1>
</Layout>
```
> Svelte 5 uses the word `children` too, but it is a snippet you render, not a value you print.

```astro file=Layout.astro
<header>Leaf &amp; Co</header>
<main><slot /></main>
```
```astro file=Page.astro main
---
import Layout from "./Layout.astro";
const { tea } = Astro.props;
---
<Layout>
  <h1>{tea.name}</h1>
</Layout>
```
> `<slot />` and `{children}` do the same job.

```react
function Layout({ children }) {
  return (
    <>
      <header>Leaf &amp; Co</header>
      <main>{children}</main>
    </>
  );
}

export default function Page({ tea }) {
  return (
    <Layout>
      <h1>{tea.name}</h1>
    </Layout>
  );
}
```
> Whatever sits between the tags arrives as a prop called `children`.

```preact
function Layout({ children }) {
  return (
    <>
      <header>Leaf &amp; Co</header>
      <main>{children}</main>
    </>
  );
}

export default function Page({ tea }) {
  return (
    <Layout>
      <h1>{tea.name}</h1>
    </Layout>
  );
}
```
> No difference.

```solid
function Layout(props) {
  return (
    <>
      <header>Leaf &amp; Co</header>
      <main>{props.children}</main>
    </>
  );
}

export default function Page(props) {
  return (
    <Layout>
      <h1>{props.tea.name}</h1>
    </Layout>
  );
}
```
> Use `props.children` once. Reading it creates the elements, so reading it twice creates them twice.

```ssx
function Layout({ children }) {
  return (
    <>
      <header>Leaf &amp; Co</header>
      <main>{children}</main>
    </>
  );
}

export default function Page({ tea }) {
  return (
    <Layout>
      <h1>{tea.name}</h1>
    </Layout>
  );
}
```
> In Lume a page can also say `layout: "base.jsx"` and arrive as `children`, just like `{% extends %}`.

```native
import { Text, View } from "react-native";

function Layout({ children }) {
  return (
    <View>
      <Text>Leaf &amp; Co</Text>
      <View>{children}</View>
    </View>
  );
}

export default function Page({ tea }) {
  return (
    <Layout>
      <Text>{tea.name}</Text>
    </Layout>
  );
}
```
> Same idea, different building blocks.

```motion
import {
  makeScene2D, Rect, Txt,
} from "@motion-canvas/2d";
import type {
  ComponentChildren,
} from "@motion-canvas/2d";

function Card({ children }: {
  children: ComponentChildren;
}) {
  return (
    <Rect layout padding={40} fill="white">
      {children}
    </Rect>
  );
}

export default makeScene2D(function* (view) {
  view.add(<Card><Txt>Sencha</Txt></Card>);
});
```
> Children are canvas nodes, and the parent lays them out.
