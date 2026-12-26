---
title: Showing one thing or another
data: { tea: { stock: 3, onSale: true } }
expect: |
  <strong>Sale</strong>
  <p>Only 3 left</p>
---
```jinja
{% if tea.onSale %}
  <strong>Sale</strong>
{% endif %}
{% if tea.stock > 0 %}
  <p>Only {{ tea.stock }} left</p>
{% else %}
  <p>Sold out</p>
{% endif %}
```
> A statement: it switches output on and off.

```nunjucks
{% if tea.onSale %}
  <strong>Sale</strong>
{% endif %}
{% if tea.stock > 0 %}
  <p>Only {{ tea.stock }} left</p>
{% else %}
  <p>Sold out</p>
{% endif %}
```
> A statement: it switches output on and off.

```twig
{% if tea.onSale %}
  <strong>Sale</strong>
{% endif %}
{% if tea.stock > 0 %}
  <p>Only {{ tea.stock }} left</p>
{% else %}
  <p>Sold out</p>
{% endif %}
```
> A statement: it switches output on and off. Twig also has `? :`, which is what JSX uses.

```liquid
{% if tea.onSale %}
  <strong>Sale</strong>
{% endif %}
{% if tea.stock > 0 %}
  <p>Only {{ tea.stock }} left</p>
{% else %}
  <p>Sold out</p>
{% endif %}
```
> In Liquid `0` and `""` count as true. In JavaScript both are false, so check your conditions when you convert.

```handlebars
{{#if tea.onSale}}
  <strong>Sale</strong>
{{/if}}
{{#if tea.stock}}
  <p>Only {{tea.stock}} left</p>
{{else}}
  <p>Sold out</p>
{{/if}}
```
> `#if` takes a value, not a comparison. JSX lets you write the comparison in place.

```ejs
<% if (tea.onSale) { %>
  <strong>Sale</strong>
<% } %>
<% if (tea.stock > 0) { %>
  <p>Only <%= tea.stock %> left</p>
<% } else { %>
  <p>Sold out</p>
<% } %>
```
> The condition can stay as it is. Only the `if` around it has to become something that *produces* a value.

```blade
@if ($tea->onSale)
  <strong>Sale</strong>
@endif
@if ($tea->stock > 0)
  <p>Only {{ $tea->stock }} left</p>
@else
  <p>Sold out</p>
@endif
```
> A statement: it switches output on and off.

```vue
<strong v-if="tea.onSale">Sale</strong>
<p v-if="tea.stock > 0">
  Only {{ tea.stock }} left
</p>
<p v-else>Sold out</p>
```
> Vue compiles `v-if` to the same `? :` you write by hand in JSX.

```svelte
{#if tea.onSale}
  <strong>Sale</strong>
{/if}
{#if tea.stock > 0}
  <p>Only {tea.stock} left</p>
{:else}
  <p>Sold out</p>
{/if}
```
> A statement: it switches output on and off.

```astro
{tea.onSale && <strong>Sale</strong>}
{tea.stock > 0 ? (
  <p>Only {tea.stock} left</p>
) : (
  <p>Sold out</p>
)}
```
> Exactly the JSX way.

```react
{tea.onSale && <strong>Sale</strong>}
{tea.stock > 0 ? (
  <p>Only {tea.stock} left</p>
) : (
  <p>Sold out</p>
)}
```
> An expression: it *produces* one of the two values.

```preact
{tea.onSale && <strong>Sale</strong>}
{tea.stock > 0 ? (
  <p>Only {tea.stock} left</p>
) : (
  <p>Sold out</p>
)}
```
> No difference.

```solid
import { Show } from "solid-js";

export default function Stock(props) {
  return (
    <>
      <Show when={props.tea.onSale}>
        <strong>Sale</strong>
      </Show>
      <Show
        when={props.tea.stock > 0}
        fallback={<p>Sold out</p>}
      >
        <p>Only {props.tea.stock} left</p>
      </Show>
    </>
  );
}
```
> `&&` and `? :` work too. `<Show>` is the house style, and it reads like the `{% if %}` you know.

```ssx
{tea.onSale && <strong>Sale</strong>}
{tea.stock > 0 ? (
  <p>Only {tea.stock} left</p>
) : (
  <p>Sold out</p>
)}
```
> No difference.

```native
import { Text } from "react-native";

export default function Stock({ tea }) {
  return (
    <>
      {tea.onSale && <Text>Sale</Text>}
      {tea.stock > 0 ? (
        <Text>Only {tea.stock} left</Text>
      ) : (
        <Text>Sold out</Text>
      )}
    </>
  );
}
```
> `{count && <Text />}` with a count of 0 leaves a bare `0` outside `<Text>`, which is an error on a phone.
