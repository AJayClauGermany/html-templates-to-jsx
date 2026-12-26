---
title: A price tag, reused
data: { tea: { name: Sencha, price: 8 } }
expect: |
  <h2>Sencha</h2>
  <span class="price">£8</span>
---
```jinja file=price.html
<span class="price">£{{ tea.price }}</span>
```
```jinja file=page.html main
<h2>{{ tea.name }}</h2>
{% include "price.html" %}
```
> The included file sees every variable the page has.

```nunjucks file=price.njk
<span class="price">£{{ tea.price }}</span>
```
```nunjucks file=page.njk main
<h2>{{ tea.name }}</h2>
{% include "price.njk" %}
```
> The included file sees every variable the page has.

```twig file=price.html.twig
<span class="price">£{{ amount }}</span>
```
```twig file=page.html.twig main
<h2>{{ tea.name }}</h2>
{% include "price.html.twig"
  with { amount: tea.price } only %}
```
> `only` hides the page's other variables. A component always works that way.

```liquid file=price.liquid
<span class="price">£{{ amount }}</span>
```
```liquid file=page.liquid main
<h2>{{ tea.name }}</h2>
{% render "price", amount: tea.price %}
```
> `render` replaced `include` so that a snippet sees only what you hand it. Components work the same way.

```handlebars file=price.hbs
<span class="price">£{{amount}}</span>
```
```handlebars file=page.hbs main
<h2>{{tea.name}}</h2>
{{> price amount=tea.price}}
```
> Partials are registered by name somewhere in your setup code.

```ejs file=price.ejs
<span class="price">£<%= amount %></span>
```
```ejs file=page.ejs main
<h2><%= tea.name %></h2>
<%- include("price", {
  amount: tea.price,
}) %>
```
> A function call with one object, which is exactly what a JSX tag compiles to. `<%-` prints its HTML unescaped.

```blade file=components/price.blade.php
@props(["amount"])

<span class="price">£{{ $amount }}</span>
```
```blade file=page.blade.php main
<h2>{{ $tea->name }}</h2>
<x-price :amount="$tea->price" />
```
> Already a tag with attributes. The colon says “what follows is PHP”, where JSX uses braces.

```vue file=Price.vue
<script setup>
defineProps(["amount"]);
</script>

<template>
  <span class="price">£{{ amount }}</span>
</template>
```
```vue file=Page.vue main
<script setup>
import Price from "./Price.vue";
defineProps(["tea"]);
</script>

<template>
  <h2>{{ tea.name }}</h2>
  <Price :amount="tea.price" />
</template>
```
> One component per file. The file *is* the component.

```svelte file=Price.svelte
<script>
  let { amount } = $props();
</script>

<span class="price">£{amount}</span>
```
```svelte file=Page.svelte main
<script>
  import Price from "./Price.svelte";
  let { tea } = $props();
</script>

<h2>{tea.name}</h2>
<Price amount={tea.price} />
```
> One component per file. The file *is* the component.

```astro file=Price.astro
---
const { amount } = Astro.props;
---
<span class="price">£{amount}</span>
```
```astro file=Page.astro main
---
import Price from "./Price.astro";
const { tea } = Astro.props;
---
<h2>{tea.name}</h2>
<Price amount={tea.price} />
```
> One component per file. The file *is* the component.

```react
function Price({ amount }) {
  return (
    <span className="price">£{amount}</span>
  );
}

export default function Page({ tea }) {
  return (
    <>
      <h2>{tea.name}</h2>
      <Price amount={tea.price} />
    </>
  );
}
```
> A partial is a function. It can sit in the same file, or be exported from another.

```preact
function Price({ amount }) {
  return <span class="price">£{amount}</span>;
}

export default function Page({ tea }) {
  return (
    <>
      <h2>{tea.name}</h2>
      <Price amount={tea.price} />
    </>
  );
}
```
> No difference.

```solid
function Price(props) {
  return (
    <span class="price">£{props.amount}</span>
  );
}

export default function Page(props) {
  return (
    <>
      <h2>{props.tea.name}</h2>
      <Price amount={props.tea.price} />
    </>
  );
}
```
> Written the same way, but Solid calls `Price` once and never again.

```ssx
function Price({ amount }) {
  return <span class="price">£{amount}</span>;
}

export default function Page({ tea }) {
  return (
    <>
      <h2>{tea.name}</h2>
      <Price amount={tea.price} />
    </>
  );
}
```
> Components may be `async` here, so one can read a file or call an API while the site builds.

```native
import { Text } from "react-native";

function Price({ amount }) {
  return <Text>£{amount}</Text>;
}

export default function Page({ tea }) {
  return (
    <>
      <Text>{tea.name}</Text>
      <Price amount={tea.price} />
    </>
  );
}
```
> Only the innermost elements changed. `Page` itself has no idea it's on a phone.

```motion
import {
  makeScene2D, Rect, Txt,
} from "@motion-canvas/2d";

function Price({ amount }: {
  amount: number;
}) {
  return (
    <Rect fill="gold" padding={16} layout>
      <Txt>{`£${amount}`}</Txt>
    </Rect>
  );
}

export default makeScene2D(function* (view) {
  view.add(<Price amount={8} />);
});
```
> A function component again. This one returns shapes.
