---
title: Printing HTML you already have
data: { post: { html: "<p>Brew at <b>70°</b>.</p>" } }
expect: |
  <article><p>Brew at <b>70°</b>.</p></article>
---
```jinja
<article>{{ post.html | safe }}</article>
```
> `safe` marks the string as trusted.

```nunjucks
<article>{{ post.html | safe }}</article>
```
> `safe` marks the string as trusted.

```twig
<article>{{ post.html|raw }}</article>
```
> `raw` marks the string as trusted.

```liquid
<article>{{ post.html }}</article>
```
> Nothing to write, because Shopify and Jekyll don't escape. The risk was there all along.

```handlebars
<article>{{{post.html}}}</article>
```
> One extra brace, and easy to miss in review.

```ejs
<article><%- post.html %></article>
```
> A minus instead of an equals sign, and easy to miss in review.

```blade
<article>{!! $post->html !!}</article>
```
> The exclamation marks are the warning. JSX uses a long name for the same purpose.

```vue
<article v-html="post.html"></article>
```
> Same idea: the HTML replaces the element's contents.

```svelte
<article>{@html post.html}</article>
```
> Works anywhere, without a wrapper element.

```astro
<article set:html={post.html} />
```
> Add it to `<Fragment>` if you don't want a wrapper.

```react
<article
  dangerouslySetInnerHTML={{
    __html: post.html,
  }}
/>
```
> Long and ugly on purpose. It needs an element to live on, and that element can have no children.

```preact
<article
  dangerouslySetInnerHTML={{
    __html: post.html,
  }}
/>
```
> The same prop. Preact also accepts the plain `innerHTML` property.

```solid
<article innerHTML={post.html} />
```
> Named after the DOM property it sets.

```ssx
<article>
  {{ __html: post.html }}
</article>
```
> A child can be raw HTML, so no wrapper is needed. That's how this site prints `<!doctype html>`.

```hono
<article
  dangerouslySetInnerHTML={{
    __html: post.html,
  }}
/>
```
> The same prop as React. Hono also has a `raw()` helper you can use as a child.
