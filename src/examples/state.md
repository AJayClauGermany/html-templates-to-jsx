---
title: A quantity that changes
data: {}
loose: true
expect: |
  <button>1 tin</button>
---
```jinja
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```nunjucks
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```twig
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```liquid
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```handlebars
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```ejs
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```blade
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> The wording of the label now exists twice: once in the template, once in the script.

```vue
<script setup>
import { ref } from "vue";
const count = ref(1);
</script>

<template>
  <button @click="count++">
    {{ count }}
    {{ count === 1 ? "tin" : "tins" }}
  </button>
</template>
```
> Vue notices the change to `count` and updates what depends on it.

```svelte
<script>
  let count = $state(1);
</script>

<button onclick={() => count++}>
  {count} {count === 1 ? "tin" : "tins"}
</button>
```
> The compiler turns `count++` into “change it and update the page”.

```astro
<button data-count="1">1 tin</button>

<script>
  const b = document.querySelector("button");
  b.addEventListener("click", () => {
    b.dataset.count++;
    b.textContent = b.dataset.count + " tins";
  });
</script>
```
> By itself Astro is in the same position as the template languages. Its answer is to embed a component from another framework.

```react
import { useState } from "react";

export default function Quantity() {
  const [count, setCount] = useState(1);
  const add = () => setCount(count + 1);

  return (
    <button onClick={add}>
      {count} {count === 1 ? "tin" : "tins"}
    </button>
  );
}
```
> `setCount` stores the new number and asks React to call `Quantity` again.

```preact
import { useState } from "preact/hooks";

export default function Quantity() {
  const [count, setCount] = useState(1);
  const add = () => setCount(count + 1);

  return (
    <button onClick={add}>
      {count} {count === 1 ? "tin" : "tins"}
    </button>
  );
}
```
> Calls the function again, like React. Only the import differs.

```solid
import { createSignal } from "solid-js";

export default function Quantity() {
  const [count, setCount] = createSignal(1);
  const add = () => setCount(count() + 1);

  return (
    <button onClick={add}>
      {count()}{" "}
      {count() === 1 ? "tin" : "tins"}
    </button>
  );
}
```
> `count` is a function. `Quantity` never runs again; only the holes that call `count()` do.

```native
import { useState } from "react";
import {
  Pressable, Text,
} from "react-native";

export default function Quantity() {
  const [count, setCount] = useState(1);
  const add = () => setCount(count + 1);

  return (
    <Pressable onPress={add}>
      <Text>
        {count} {count === 1 ? "tin" : "tins"}
      </Text>
    </Pressable>
  );
}
```
> `useState` comes from `react`, not `react-native`. State belongs to React; drawing belongs to the platform.

```motion
import {
  makeScene2D, Txt,
} from "@motion-canvas/2d";
import {
  createSignal,
} from "@motion-canvas/core";

export default makeScene2D(function* (view) {
  const count = createSignal(1);

  view.add(
    <Txt
      fill="white"
      text={() =>
        `${count().toFixed(0)} tins`}
    />
  );

  yield* count(12, 2);
});
```
> Signals, as in Solid. The last line counts from 1 to 12 over two seconds and the text follows.
