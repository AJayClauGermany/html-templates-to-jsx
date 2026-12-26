---
title: Reacting to a click
data: { tea: { name: Sencha } }
loose: true
expect: |
  <button>Add Sencha</button>
---
```jinja
<button>Add {{ tea.name }}</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert({{ tea.name | tojson }});
  });
</script>
```
> Two worlds: the template ends on the server, then a script finds its way back to the element.

```nunjucks
<button>Add {{ tea.name }}</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert({{ tea.name | dump | safe }});
  });
</script>
```
> Two worlds: the template ends on the server, then a script finds its way back to the element.

```twig
<button>Add {{ tea.name }}</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert({{ tea.name|json_encode|raw }});
  });
</script>
```
> Two worlds: the template ends on the server, then a script finds its way back to the element.

```liquid
<button>Add {{ tea.name }}</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert({{ tea.name | json }});
  });
</script>
```
> Two worlds: the template ends on the server, then a script finds its way back to the element.

```handlebars
<button data-tea="{{tea.name}}">
  Add {{tea.name}}
</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert(button.dataset.tea);
  });
</script>
```
> Two worlds: the template ends on the server, then a script finds its way back to the element.

```ejs
<button data-tea="<%= tea.name %>">
  Add <%= tea.name %>
</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert(button.dataset.tea);
  });
</script>
```
> JavaScript twice, but in two places: the holes run on the server, the script in the browser.

```blade
<button>Add {{ $tea->name }}</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert(@json($tea->name));
  });
</script>
```
> Two worlds: the template ends on the server, then a script finds its way back to the element.

```vue
<script setup>
const { tea } = defineProps(["tea"]);

function add() {
  alert(tea.name);
}
</script>

<template>
  <button @click="add">
    Add {{ tea.name }}
  </button>
</template>
```
> `@click="add"` and `onClick={add}` say the same thing.

```svelte
<script>
  let { tea } = $props();

  function add() {
    alert(tea.name);
  }
</script>

<button onclick={add}>Add {tea.name}</button>
```
> The same, in lowercase like the DOM.

```astro
<button data-tea={tea.name}>
  Add {tea.name}
</button>

<script>
  const button =
    document.querySelector("button");
  button.addEventListener("click", () => {
    alert(button.dataset.tea);
  });
</script>
```
> Astro has JSX's braces but is a template: it runs once, on the server. For events you add a script or an island.

```react
export default function Add({ tea }) {
  function add() {
    alert(tea.name);
  }

  return (
    <button onClick={add}>
      Add {tea.name}
    </button>
  );
}
```
> You hand over the function itself. No selector, and no serialising of data.

```preact
export default function Add({ tea }) {
  function add() {
    alert(tea.name);
  }

  return (
    <button onClick={add}>
      Add {tea.name}
    </button>
  );
}
```
> Attaches a real DOM listener, so lowercase `onclick` works as well.

```solid
export default function Add(props) {
  function add() {
    alert(props.tea.name);
  }

  return (
    <button onClick={add}>
      Add {props.tea.name}
    </button>
  );
}
```
> Must be camelCase. Lowercase `onclick` is treated as a plain attribute.

```ssx static
export default function Add({ tea }) {
  // Nothing to attach a function to:
  // SSX only prints text at build time.
  return (
    <button data-tea={tea.name}>
      Add {tea.name}
    </button>
  );
}
```
> You're back in template land. Add a script, or bundle a Preact island as this site does.

```native
import {
  Alert, Pressable, Text,
} from "react-native";

export default function Add({ tea }) {
  function add() {
    Alert.alert(tea.name);
  }

  return (
    <Pressable onPress={add}>
      <Text>Add {tea.name}</Text>
    </Pressable>
  );
}
```
> Fingers press; they don't click. The pattern is the same.

```motion
import {
  makeScene2D, Txt,
} from "@motion-canvas/2d";
import {
  createRef, waitFor,
} from "@motion-canvas/core";

export default makeScene2D(function* (view) {
  const label = createRef<Txt>();
  view.add(
    <Txt ref={label} fill="white">Sencha</Txt>
  );

  yield* waitFor(1);
  yield* label().scale(1.5, 0.3);
});
```
> A video has no clicks. Time does the driving, line by line.
