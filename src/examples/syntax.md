---
title: Comments, void tags and two roots
data: { tea: { name: Sencha, image: /sencha.jpg } }
expect: |
  <img src="/sencha.jpg" alt="">
  <h2>Sencha</h2>
---
```jinja
{# Not sent to the browser #}
<img src="{{ tea.image }}" alt="">
<h2>{{ tea.name }}</h2>
```
> Two elements side by side is no problem. It's only text.

```nunjucks
{# Not sent to the browser #}
<img src="{{ tea.image }}" alt="">
<h2>{{ tea.name }}</h2>
```
> Two elements side by side is no problem. It's only text.

```twig
{# Not sent to the browser #}
<img src="{{ tea.image }}" alt="">
<h2>{{ tea.name }}</h2>
```
> Two elements side by side is no problem. It's only text.

```liquid
{% comment %}Not sent{% endcomment %}
<img src="{{ tea.image }}" alt="">
<h2>{{ tea.name }}</h2>
```
> Two elements side by side is no problem. It's only text.

```handlebars
{{! Not sent to the browser }}
<img src="{{tea.image}}" alt="">
<h2>{{tea.name}}</h2>
```
> Two elements side by side is no problem. It's only text.

```ejs
<%# Not sent to the browser %>
<img src="<%= tea.image %>" alt="">
<h2><%= tea.name %></h2>
```
> Two elements side by side is no problem. It's only text.

```blade
{{-- Not sent to the browser --}}
<img src="{{ $tea->image }}" alt="">
<h2>{{ $tea->name }}</h2>
```
> Two elements side by side is no problem. It's only text.

```vue
<!-- Removed in production builds -->
<img :src="tea.image" alt="">
<h2>{{ tea.name }}</h2>
```
> Vue 3 allows several roots. HTML comments are stripped from production builds.

```svelte
<!-- Not sent to the browser -->
<img src={tea.image} alt="" />
<h2>{tea.name}</h2>
```
> Several roots are fine. HTML comments are dropped.

```astro
{/* Not sent to the browser */}
<img src={tea.image} alt="">
<h2>{tea.name}</h2>
```
> Several roots and unclosed `<img>` are fine, because the file is still HTML first.

```react
export default function Tea({ tea }) {
  return (
    <>
      {/* Not sent to the browser */}
      <img src={tea.image} alt="" />
      <h2>{tea.name}</h2>
    </>
  );
}
```
> A function returns one value, so siblings need a wrapper. `<>…</>` is a wrapper that prints nothing.

```preact
export default function Tea({ tea }) {
  return (
    <>
      {/* Not sent to the browser */}
      <img src={tea.image} alt="" />
      <h2>{tea.name}</h2>
    </>
  );
}
```
> Same rules. They belong to JSX, not to React.

```solid
export default function Tea(props) {
  return (
    <>
      {/* Not sent to the browser */}
      <img src={props.tea.image} alt="" />
      <h2>{props.tea.name}</h2>
    </>
  );
}
```
> Same rules. They belong to JSX, not to React.

```ssx
export default function Tea({ tea }) {
  return (
    <>
      {/* Not sent to the browser */}
      <img src={tea.image} alt="" />
      <h2>{tea.name}</h2>
    </>
  );
}
```
> You type `<img />` and the output says `<img>`. The slash is for the JSX parser only.

```motion
import {
  Circle, makeScene2D, Txt,
} from "@motion-canvas/2d";

export default makeScene2D(function* (view) {
  view.add(
    <>
      {/* Two nodes, one value */}
      <Circle size={80} fill="green" />
      <Txt y={90} fill="white">Sencha</Txt>
    </>
  );
});
```
> Fragments work here too: `view.add` receives both nodes at once.
