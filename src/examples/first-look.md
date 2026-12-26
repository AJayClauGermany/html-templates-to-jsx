---
title: A list of teas
data: { teas: [{ name: Sencha, price: 8 }, { name: Assam, price: 6 }] }
expect: |
  <ul class="teas">
    <li>Sencha, £8</li>
    <li>Assam, £6</li>
  </ul>
---
```jinja
<ul class="teas">
  {% for tea in teas %}
    <li>{{ tea.name }}, £{{ tea.price }}</li>
  {% endfor %}
</ul>
```
> An HTML file. The code lives in the holes.

```nunjucks
<ul class="teas">
  {% for tea in teas %}
    <li>{{ tea.name }}, £{{ tea.price }}</li>
  {% endfor %}
</ul>
```
> An HTML file. The code lives in the holes.

```twig
<ul class="teas">
  {% for tea in teas %}
    <li>{{ tea.name }}, £{{ tea.price }}</li>
  {% endfor %}
</ul>
```
> An HTML file. The code lives in the holes.

```liquid
<ul class="teas">
  {% for tea in teas %}
    <li>{{ tea.name }}, £{{ tea.price }}</li>
  {% endfor %}
</ul>
```
> An HTML file. The code lives in the holes.

```handlebars
<ul class="teas">
  {{#each teas}}
    <li>{{name}}, £{{price}}</li>
  {{/each}}
</ul>
```
> An HTML file. The code lives in the holes.

```ejs
<ul class="teas">
  <% teas.forEach((tea) => { %>
    <li><%= tea.name %>, £<%= tea.price %></li>
  <% }) %>
</ul>
```
> Still an HTML file, but the holes already hold plain JavaScript.

```blade
<ul class="teas">
  @foreach ($teas as $tea)
    <li>{{ $tea->name }}, £{{ $tea->price }}</li>
  @endforeach
</ul>
```
> An HTML file. The code lives in the holes and in words that start with `@`.

```vue
<ul class="teas">
  <li v-for="tea in teas">
    {{ tea.name }}, £{{ tea.price }}
  </li>
</ul>
```
> Still HTML first. Vue puts most of its code in attributes instead of tags.

```svelte
<ul class="teas">
  {#each teas as tea}
    <li>{tea.name}, £{tea.price}</li>
  {/each}
</ul>
```
> HTML first, with single braces. That is one step from JSX already.

```astro
<ul class="teas">
  {teas.map((tea) => (
    <li>{tea.name}, £{tea.price}</li>
  ))}
</ul>
```
> The closest relative. Astro's markup section is an HTML page that borrows JSX's braces.

```react
export default function TeaList({ teas }) {
  return (
    <ul className="teas">
      {teas.map((tea) => (
        <li key={tea.name}>
          {tea.name}, £{tea.price}
        </li>
      ))}
    </ul>
  );
}
```
> A JavaScript file. The markup is a value that the function returns.

```preact
export default function TeaList({ teas }) {
  return (
    <ul class="teas">
      {teas.map((tea) => (
        <li key={tea.name}>
          {tea.name}, £{tea.price}
        </li>
      ))}
    </ul>
  );
}
```
> The same function. Preact is happy with plain `class`.

```solid
import { For } from "solid-js";

export default function TeaList(props) {
  return (
    <ul class="teas">
      <For each={props.teas}>
        {(tea) => (
          <li>{tea.name}, £{tea.price}</li>
        )}
      </For>
    </ul>
  );
}
```
> The same syntax, but Solid loops with a component. You'll see why in the lesson on loops.

```ssx
export default function TeaList({ teas }) {
  return (
    <ul class="teas">
      {teas.map((tea) => (
        <li>{tea.name}, £{tea.price}</li>
      ))}
    </ul>
  );
}
```
> Runs once at build time and prints a string of HTML. This page was made this way.
