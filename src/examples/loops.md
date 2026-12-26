---
title: Repeating a list, or saying it's empty
data: { teas: [{ id: 1, name: Sencha }, { id: 2, name: Assam }] }
expect: |
  <ol>
    <li>1. Sencha</li>
    <li>2. Assam</li>
  </ol>
---
```jinja
<ol>
  {% for tea in teas %}
    <li>{{ loop.index }}. {{ tea.name }}</li>
  {% else %}
    <li>No teas yet</li>
  {% endfor %}
</ol>
```
> `loop.index` counts from 1. JavaScript counts from 0.

```nunjucks
<ol>
  {% for tea in teas %}
    <li>{{ loop.index }}. {{ tea.name }}</li>
  {% else %}
    <li>No teas yet</li>
  {% endfor %}
</ol>
```
> `loop.index` counts from 1. JavaScript counts from 0.

```twig
<ol>
  {% for tea in teas %}
    <li>{{ loop.index }}. {{ tea.name }}</li>
  {% else %}
    <li>No teas yet</li>
  {% endfor %}
</ol>
```
> `loop.index` counts from 1. JavaScript counts from 0.

```liquid
<ol>
  {% for tea in teas %}
    <li>
      {{ forloop.index }}. {{ tea.name }}
    </li>
  {% else %}
    <li>No teas yet</li>
  {% endfor %}
</ol>
```
> `forloop.index` counts from 1. JavaScript counts from 0.

```handlebars file=page.hbs main
<ol>
  {{#each teas}}
    <li>{{next @index}}. {{name}}</li>
  {{else}}
    <li>No teas yet</li>
  {{/each}}
</ol>
```
```handlebars file=helpers.js
Handlebars.registerHelper(
  "next", (n) => n + 1
);
```
> Inside `#each`, bare names mean “on this item”. JSX has no such magic: you name the item yourself.

```ejs
<ol>
  <% if (!teas.length) { %>
    <li>No teas yet</li>
  <% } %>
  <% teas.forEach((tea, i) => { %>
    <li><%= i + 1 %>. <%= tea.name %></li>
  <% }) %>
</ol>
```
> `forEach` does something for each item. `map` does the same and hands back the results, which is what JSX needs.

```blade
<ol>
  @forelse ($teas as $tea)
    <li>
      {{ $loop->iteration }}. {{ $tea->name }}
    </li>
  @empty
    <li>No teas yet</li>
  @endforelse
</ol>
```
> `$loop->iteration` counts from 1, `$loop->index` from 0, like JavaScript.

```vue
<ol>
  <li v-if="!teas.length">No teas yet</li>
  <li v-for="(tea, i) in teas" :key="tea.id">
    {{ i + 1 }}. {{ tea.name }}
  </li>
</ol>
```
> `:key` is the same idea as `key` in React.

```svelte
<ol>
  {#each teas as tea, i (tea.id)}
    <li>{i + 1}. {tea.name}</li>
  {:else}
    <li>No teas yet</li>
  {/each}
</ol>
```
> `(tea.id)` is Svelte's way to write React's `key`.

```astro
<ol>
  {teas.length === 0 && <li>No teas yet</li>}
  {teas.map((tea, i) => (
    <li>{i + 1}. {tea.name}</li>
  ))}
</ol>
```
> The JSX way, without `key`: Astro renders once and never compares lists.

```react
<ol>
  {teas.length === 0 && <li>No teas yet</li>}
  {teas.map((tea, i) => (
    <li key={tea.id}>
      {i + 1}. {tea.name}
    </li>
  ))}
</ol>
```
> `map` is a normal array method. It turns a list of data into a list of elements.

```preact
<ol>
  {teas.length === 0 && <li>No teas yet</li>}
  {teas.map((tea, i) => (
    <li key={tea.id}>
      {i + 1}. {tea.name}
    </li>
  ))}
</ol>
```
> No difference.

```solid
import { For } from "solid-js";

export default function Teas(props) {
  return (
    <ol>
      <For
        each={props.teas}
        fallback={<li>No teas yet</li>}
      >
        {(tea, i) => (
          <li>{i() + 1}. {tea.name}</li>
        )}
      </For>
    </ol>
  );
}
```
> `<For>` keeps the rows it has already made, so there is no `key`. `i` is a function because the position can change later.

```ssx
<ol>
  {teas.length === 0 && <li>No teas yet</li>}
  {teas.map((tea, i) => (
    <li>{i + 1}. {tea.name}</li>
  ))}
</ol>
```
> No `key`: the page is printed once, so there is nothing to compare.

```native
import { FlatList, Text } from "react-native";

export default function Teas({ teas }) {
  return (
    <FlatList
      data={teas}
      keyExtractor={(tea) => String(tea.id)}
      renderItem={({ item, index }) => (
        <Text>{index + 1}. {item.name}</Text>
      )}
      ListEmptyComponent={
        <Text>No teas yet</Text>
      }
    />
  );
}
```
> `map` works for short lists. `FlatList` renders only the rows on screen.

```motion
import {
  Layout, makeScene2D, Txt,
} from "@motion-canvas/2d";

const teas = ["Sencha", "Assam"];

export default makeScene2D(function* (view) {
  view.add(
    <Layout layout direction="column">
      {teas.map((tea, i) => (
        <Txt fill="white">
          {`${i + 1}. ${tea}`}
        </Txt>
      ))}
    </Layout>
  );
});
```
> `map` again. Only what the elements turn into is different.
