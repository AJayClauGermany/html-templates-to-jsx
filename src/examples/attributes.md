---
title: A link with dynamic attributes
data: { tea: { url: /sencha, name: Sencha, kind: green, soldOut: true } }
expect: |
  <a class="tea tea-green" href="/sencha" tabindex="0">Sencha</a>
  <button disabled style="color: crimson">Buy</button>
---
```jinja
<a class="tea tea-{{ tea.kind }}"
   href="{{ tea.url }}"
   tabindex="0">{{ tea.name }}</a>
<button style="color: crimson"
  {% if tea.soldOut %}disabled{% endif %}>
  Buy
</button>
```
> You are gluing text together, so quotes and stray spaces are your responsibility.

```nunjucks
<a class="tea tea-{{ tea.kind }}"
   href="{{ tea.url }}"
   tabindex="0">{{ tea.name }}</a>
<button style="color: crimson"
  {% if tea.soldOut %}disabled{% endif %}>
  Buy
</button>
```
> You are gluing text together, so quotes and stray spaces are your responsibility.

```twig
<a class="tea tea-{{ tea.kind }}"
   href="{{ tea.url }}"
   tabindex="0">{{ tea.name }}</a>
<button style="color: crimson"
  {% if tea.soldOut %}disabled{% endif %}>
  Buy
</button>
```
> You are gluing text together, so quotes and stray spaces are your responsibility.

```liquid
<a class="tea tea-{{ tea.kind }}"
   href="{{ tea.url }}"
   tabindex="0">{{ tea.name }}</a>
<button style="color: crimson"
  {% if tea.soldOut %}disabled{% endif %}>
  Buy
</button>
```
> You are gluing text together, so quotes and stray spaces are your responsibility.

```handlebars
<a class="tea tea-{{tea.kind}}"
   href="{{tea.url}}"
   tabindex="0">{{tea.name}}</a>
<button style="color: crimson"
  {{#if tea.soldOut}}disabled{{/if}}>
  Buy
</button>
```
> You are gluing text together, so quotes and stray spaces are your responsibility.

```ejs
<a class="tea tea-<%= tea.kind %>"
   href="<%= tea.url %>"
   tabindex="0"><%= tea.name %></a>
<button style="color: crimson"
  <%= tea.soldOut ? "disabled" : "" %>>
  Buy
</button>
```
> The `? :` is the one you'll use in JSX. The quotes around each value are still your job.

```blade
<a class="tea tea-{{ $tea->kind }}"
   href="{{ $tea->url }}"
   tabindex="0">{{ $tea->name }}</a>
<button style="color: crimson"
  @disabled($tea->soldOut)>
  Buy
</button>
```
> `@disabled(…)` does what `disabled={…}` does. There is `@checked`, `@selected`, `@class` and `@style` as well.

```vue
<a :class="`tea tea-${tea.kind}`"
   :href="tea.url"
   tabindex="0">{{ tea.name }}</a>
<button :disabled="tea.soldOut"
  :style="{ color: 'crimson' }">
  Buy
</button>
```
> The colon does the job of JSX's braces: “what follows is JavaScript”.

```svelte
<a class="tea tea-{tea.kind}"
   href={tea.url}
   tabindex="0">{tea.name}</a>
<button disabled={tea.soldOut}
  style:color="crimson">
  Buy
</button>
```
> Svelte allows braces *inside* a quoted string. JSX does not.

```astro
<a class={`tea tea-${tea.kind}`}
   href={tea.url}
   tabindex="0">{tea.name}</a>
<button disabled={tea.soldOut}
  style={{ color: "crimson" }}>
  Buy
</button>
```
> JSX's rules, but with HTML's attribute names.

```react
<a className={`tea tea-${tea.kind}`}
   href={tea.url}
   tabIndex={0}>{tea.name}</a>
<button disabled={tea.soldOut}
  style={{ color: "crimson" }}>
  Buy
</button>
```
> `className` and `tabIndex` are the browser's DOM property names. React uses those instead of HTML's.

```preact
<a class={`tea tea-${tea.kind}`}
   href={tea.url}
   tabindex="0">{tea.name}</a>
<button disabled={tea.soldOut}
  style={{ color: "crimson" }}>
  Buy
</button>
```
> Accepts HTML's names and React's.

```solid
<a class={["tea", `tea-${tea.kind}`]}
   href={tea.url}
   tabindex="0">{tea.name}</a>
<button disabled={tea.soldOut}
  style={{ color: "crimson" }}>
  Buy
</button>
```
> HTML names. `class` also takes a list or an object. In `style`, keys are CSS names such as `"font-size"`.

```ssx
<a class={`tea tea-${tea.kind}`}
   href={tea.url}
   tabindex="0">{tea.name}</a>
<button disabled={tea.soldOut}
  style="color: crimson">
  Buy
</button>
```
> HTML names. A plain `style` string is fine too.

```native static
<Pressable
  disabled={tea.soldOut}
  style={{ backgroundColor: "crimson" }}
  onPress={buy}
>
  <Text>Buy</Text>
</Pressable>
```
> There is no HTML, so there are no HTML attributes. Each component defines the props it takes.

```motion
import {
  makeScene2D, Rect,
} from "@motion-canvas/2d";

export default makeScene2D(function* (view) {
  view.add(
    <Rect
      width={320}
      height={120}
      radius={16}
      fill="crimson"
    />
  );
});
```
> Numbers need braces: `width="320"` would pass text, and Motion Canvas wants a number.
