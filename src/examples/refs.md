---
title: Getting hold of the real element
data: {}
loose: true
expect: |
  <input type="search">
  <button>Search teas</button>
---
```jinja
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```nunjucks
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```twig
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```liquid
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```handlebars
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```ejs
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```blade
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```vue
<script setup>
import { useTemplateRef } from "vue";
const input = useTemplateRef("input");
</script>

<template>
  <input type="search" ref="input">
  <button @click="input.focus()">
    Search teas
  </button>
</template>
```
> Matched by name. In JSX you pass the holder itself.

```svelte
<script>
  let input;
</script>

<input type="search" bind:this={input} />
<button onclick={() => input.focus()}>
  Search teas
</button>
```
> `bind:this` fills in a variable, like Solid's `ref`.

```astro
<input type="search" id="q">
<button id="go">Search teas</button>

<script>
  const input = document.getElementById("q");
  document.getElementById("go").onclick =
    () => input.focus();
</script>
```
> An `id` is a name shared with the entire page.

```react
import { useRef } from "react";

export default function Search() {
  const input = useRef(null);

  return (
    <>
      <input type="search" ref={input} />
      <button
        onClick={() => input.current.focus()}
      >
        Search teas
      </button>
    </>
  );
}
```
> `useRef` makes a small box. React puts the element in `input.current` once it exists.

```preact
import { useRef } from "preact/hooks";

export default function Search() {
  const input = useRef(null);

  return (
    <>
      <input type="search" ref={input} />
      <button
        onClick={() => input.current.focus()}
      >
        Search teas
      </button>
    </>
  );
}
```
> No difference.

```solid
export default function Search() {
  let input;

  return (
    <>
      <input
        type="search"
        ref={(element) => (input = element)}
      />
      <button onClick={() => input.focus()}>
        Search teas
      </button>
    </>
  );
}
```
> The body runs once, so a plain variable is enough to hold the element.

```motion
import {
  Circle, makeScene2D,
} from "@motion-canvas/2d";
import {
  createRef,
} from "@motion-canvas/core";

export default makeScene2D(function* (view) {
  const dot = createRef<Circle>();

  view.add(
    <Circle ref={dot} size={80} fill="gold" />
  );

  yield* dot().x(300, 1);
});
```
> Refs are the main tool here. Nearly every animation is “get the node, change it over time”.
