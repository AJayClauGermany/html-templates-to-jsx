---
title: Defaults and passing the rest along
data: { label: Add to basket, id: buy }
expect: |
  <button class="btn btn-small" id="buy" title="One tin">Add to basket</button>
---
```jinja
{% macro button(label, size="small") %}
<button class="btn btn-{{ size }}"
  {{ kwargs | xmlattr }}>{{ label }}</button>
{% endmacro %}

{{ button(label, id=id, title="One tin") }}
```
> A macro with default arguments is the closest thing to a component. `kwargs` catches the extras.

```nunjucks
{% macro button(label, size="small", id="",
                title="") %}
<button class="btn btn-{{ size }}"
  id="{{ id }}"
  title="{{ title }}">{{ label }}</button>
{% endmacro %}

{{ button(label, id=id, title="One tin") }}
```
> A macro with default arguments is the closest thing to a component. Every attribute has to be listed.

```twig
{% macro button(label, size = "small",
                attrs = {}) %}
<button class="btn btn-{{ size }}"
  {% for name, value in attrs %}
    {{ name }}="{{ value }}"
  {% endfor %}>{{ label }}</button>
{% endmacro %}

{{ _self.button(label,
  attrs: { id: id, title: "One tin" }) }}
```
> A macro with default arguments is the closest thing to a component. The extras travel in an object that you unpack yourself.

```liquid file=button.liquid
{% assign scale = scale | default: "small" %}
<button class="btn btn-{{ scale }}"
  id="{{ id }}" title="{{ title }}">
  {{ label }}
</button>
```
```liquid file=page.liquid main
{% render "button",
  label: label, id: id, title: "One tin" %}
```
> The default is a filter, and every attribute has to be listed. (`size` has a built-in meaning in Liquid, hence `scale`.)

```handlebars file=button.hbs
<button
  class="btn btn-{{#if size}}{{size}}
    {{~else}}small{{/if}}"
  id="{{id}}" title="{{title}}">
  {{label}}
</button>
```
```handlebars file=page.hbs main
{{> button label=label id=id title="One tin"}}
```
> Hash arguments are props. There is no built-in default value.

```ejs file=button.ejs
<button
  class="btn btn-<%= locals.size ?? "small" %>"
  id="<%= id %>" title="<%= title %>">
  <%= label %>
</button>
```
```ejs file=page.ejs main
<%- include("button", {
  label, id, title: "One tin",
}) %>
```
> It has to be `locals.size`, because a bare `size` that nobody passed stops with an error.

```blade file=components/button.blade.php
@props(["size" => "small"])

<button {{ $attributes->class([
  "btn", "btn-$size",
]) }}>{{ $slot }}</button>
```
```blade file=page.blade.php main
<x-button :id="$id" title="One tin">
  {{ $label }}
</x-button>
```
> `@props` lists the defaults, and `$attributes` holds everything else. In JSX, one line of destructuring does both.

```vue file=Button.vue
<script setup>
const { size = "small" } =
  defineProps(["label", "size"]);
</script>

<template>
  <button :class="`btn btn-${size}`">
    {{ label }}
  </button>
</template>
```
```vue file=Page.vue main
<script setup>
import Button from "./Button.vue";
defineProps(["label", "id"]);
</script>

<template>
  <Button :label="label" :id="id"
    title="One tin" />
</template>
```
> Vue adds undeclared props to the root element for you (“fallthrough attributes”). JSX makes you write the spread.

```svelte file=Button.svelte
<script>
  let { label, size = "small", ...rest }
    = $props();
</script>

<button class="btn btn-{size}" {...rest}>
  {label}
</button>
```
```svelte file=Page.svelte main
<script>
  import Button from "./Button.svelte";
  let { label, id } = $props();
</script>

<Button {label} {id} title="One tin" />
```
> The same destructuring and the same spread. `{label}` is Svelte's shorthand; JSX needs `label={label}`.

```astro file=Button.astro
---
const { label, size = "small", ...rest }
  = Astro.props;
---
<button class={`btn btn-${size}`} {...rest}>
  {label}
</button>
```
```astro file=Page.astro main
---
import Button from "./Button.astro";
const { label, id } = Astro.props;
---
<Button label={label} id={id}
  title="One tin" />
```
> The same destructuring and the same spread.

```react
function Button({
  label, size = "small", ...rest
}) {
  return (
    <button
      className={`btn btn-${size}`}
      {...rest}
    >
      {label}
    </button>
  );
}

export default function Page({ label, id }) {
  return (
    <Button label={label} id={id}
      title="One tin" />
  );
}
```
> Default values, renaming and “the rest” are plain JavaScript destructuring.

```preact
function Button({
  label, size = "small", ...rest
}) {
  return (
    <button
      class={`btn btn-${size}`}
      {...rest}
    >
      {label}
    </button>
  );
}

export default function Page({ label, id }) {
  return (
    <Button label={label} id={id}
      title="One tin" />
  );
}
```
> No difference.

```solid
import { merge, omit } from "solid-js";

function Button(props) {
  const p = merge({ size: "small" }, props);
  const rest = omit(props, "label", "size");
  return (
    <button
      class={`btn btn-${p.size}`}
      {...rest}
    >
      {p.label}
    </button>
  );
}

export default function Page(props) {
  return (
    <Button label={props.label} id={props.id}
      title="One tin" />
  );
}
```
> Destructuring would read each prop once and lose later updates, so Solid ships helpers that don't.

```ssx
function Button({
  label, size = "small", ...rest
}) {
  return (
    <button
      class={`btn btn-${size}`}
      {...rest}
    >
      {label}
    </button>
  );
}

export default function Page({ label, id }) {
  return (
    <Button label={label} id={id}
      title="One tin" />
  );
}
```
> No difference.

```native
import {
  Pressable, Text,
} from "react-native";

function Button({
  label, size = "small", ...rest
}) {
  return (
    <Pressable {...rest}>
      <Text>{label}</Text>
    </Pressable>
  );
}

export default function Page({ label, id }) {
  return (
    <Button label={label} nativeID={id} />
  );
}
```
> The spread goes to `Pressable`, so callers can pass anything `Pressable` understands.
