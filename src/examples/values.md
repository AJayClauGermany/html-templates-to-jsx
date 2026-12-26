---
title: Printing values
data: { user: { name: "Ada <Lovelace>", cups: 3 } }
expect: |
  <p>Hello, Ada &lt;Lovelace&gt;!</p>
  <p>That makes 4 cups.</p>
---
```jinja
<p>Hello, {{ user.name }}!</p>
<p>That makes {{ user.cups + 1 }} cups.</p>
```
> Escaping depends on setup. Flask turns it on for `.html` files; plain Jinja leaves it off.

```nunjucks
<p>Hello, {{ user.name }}!</p>
<p>That makes {{ user.cups + 1 }} cups.</p>
```
> Escapes by default through the `autoescape` option.

```twig
<p>Hello, {{ user.name }}!</p>
<p>That makes {{ user.cups + 1 }} cups.</p>
```
> Escaped by default. As in JSX, you have to ask for the opposite.

```liquid
<p>Hello, {{ user.name | escape }}!</p>
<p>
  That makes {{ user.cups | plus: 1 }} cups.
</p>
```
> Liquid has no arithmetic, so sums are filters, and in Shopify and Jekyll you ask for escaping yourself.

```handlebars file=page.hbs main
<p>Hello, {{user.name}}!</p>
<p>That makes {{add user.cups 1}} cups.</p>
```
```handlebars file=helpers.js
Handlebars.registerHelper(
  "add", (a, b) => a + b
);
```
> Double braces escape. Any calculation has to be a registered helper.

```ejs
<p>Hello, <%= user.name %>!</p>
<p>That makes <%= user.cups + 1 %> cups.</p>
```
> `<%=` escapes. Inside it is JavaScript already, so it moves into JSX unchanged.

```blade
<p>Hello, {{ $user->name }}!</p>
<p>That makes {{ $user->cups + 1 }} cups.</p>
```
> Always escaped. The holes hold PHP: drop the `$`, and `->` becomes a dot.

```vue
<p>Hello, {{ user.name }}!</p>
<p>That makes {{ user.cups + 1 }} cups.</p>
```
> The holes already take JavaScript expressions, so nothing new to learn here.

```svelte
<p>Hello, {user.name}!</p>
<p>That makes {user.cups + 1} cups.</p>
```
> Identical to JSX.

```astro
<p>Hello, {user.name}!</p>
<p>That makes {user.cups + 1} cups.</p>
```
> Identical to JSX.

```react
<p>Hello, {user.name}!</p>
<p>That makes {user.cups + 1} cups.</p>
```
> One pair of braces. Always escaped.

```preact
<p>Hello, {user.name}!</p>
<p>That makes {user.cups + 1} cups.</p>
```
> No difference.

```solid
<p>Hello, {user.name}!</p>
<p>That makes {user.cups + 1} cups.</p>
```
> Looks the same, but Solid keeps each hole live: when a value changes, only that hole is updated.

```ssx
<p>Hello, {user.name}!</p>
<p>That makes {user.cups + 1} cups.</p>
```
> The same, with one exception: `{true}` prints the word “true” here, where React prints nothing.

```native
import { Text, View } from "react-native";

export default function Hello({ user }) {
  return (
    <View>
      <Text>Hello, {user.name}!</Text>
      <Text>
        That makes {user.cups + 1} cups.
      </Text>
    </View>
  );
}
```
> Braces work the same. The tags differ because phones have no `<p>`, and text must sit inside `<Text>`.

```motion
import {
  makeScene2D, Txt,
} from "@motion-canvas/2d";

const user = { name: "Ada", cups: 3 };

export default makeScene2D(function* (view) {
  view.add(
    <Txt fill="white">
      {`That makes ${user.cups + 1} cups.`}
    </Txt>
  );
});
```
> `<Txt>` draws letters on a canvas. Here the whole sentence is one JavaScript string.
