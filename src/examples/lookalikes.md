---
title: The same card in templates that look like JSX
data: { teas: [{ id: 1, name: Sencha }, { id: 2, name: Assam }] }
expect: |
  <article>
    <h2>Our teas</h2>
    <ul><li>Sencha</li><li>Assam</li></ul>
    <footer>2 teas</footer>
  </article>
---
```react
function Card({ title, foot, children }) {
  return (
    <article>
      <h2>{title}</h2>
      {children}
      <footer>{foot}</footer>
    </article>
  );
}

export default function Page({ teas }) {
  return (
    <Card title="Our teas"
      foot={<>{teas.length} teas</>}>
      <ul>
        {teas.map((tea) => (
          <li key={tea.id}>{tea.name}</li>
        ))}
      </ul>
    </Card>
  );
}
```

```jinjax file=Card.jinja
{#def title, foot #}
<article>
  <h2>{{ title }}</h2>
  {{ content }}
  <footer>{{ foot }}</footer>
</article>
```
```jinjax file=Page.jinja main
{#def teas #}
<Card title="Our teas"
  foot={{ "%d teas" | format(teas | length) }}>
  <ul>
    {% for tea in teas %}
      <li>{{ tea.name }}</li>
    {% endfor %}
  </ul>
</Card>
```

```heex static file=card.html.heex
<article>
  <h2>{@title}</h2>
  {render_slot(@inner_block)}
  <footer>{render_slot(@foot)}</footer>
</article>
```
```heex static file=page.html.heex main
<.card title="Our teas">
  <ul>
    <li :for={tea <- @teas}>{tea.name}</li>
  </ul>
  <:foot>{length(@teas)} teas</:foot>
</.card>
```

```templ static
templ Card(title string, foot templ.Component) {
	<article>
		<h2>{ title }</h2>
		{ children... }
		<footer>
			@foot
		</footer>
	</article>
}

templ Count(teas []Tea) {
	{ len(teas) } teas
}

templ Page(teas []Tea) {
	@Card("Our teas", Count(teas)) {
		<ul>
			for _, tea := range teas {
				<li>{ tea.Name }</li>
			}
		</ul>
	}
}
```

```tdom static
from tdom import html

def Card(children, title, foot):
    return t"""
      <article>
        <h2>{title}</h2>
        {children}
        <footer>{foot}</footer>
      </article>
    """

def Page(teas):
    items = [t"<li>{tea.name}</li>" for tea in teas]
    return html(t"""
      <{Card} title="Our teas" foot={t"{len(teas)} teas"}>
        <ul>{items}</ul>
      </{Card}>
    """)
```

```marko file=card.marko
<article>
  <h2>${input.title}</h2>
  <${input.content}/>
  <footer><${input.foot}/></footer>
</article>
```
```marko file=page.marko main
import Card from "./card.marko"

<Card title="Our teas">
  <ul>
    <for|tea| of=input.teas by="id">
      <li>${tea.name}</li>
    </for>
  </ul>
  <@foot>${input.teas.length} teas</@foot>
</Card>
```

```tsrx
function Card({ title, foot, children }) @{
  <article>
    <h2>{title}</h2>
    {children}
    <footer>{foot}</footer>
  </article>
}

export default function Page({ teas }) @{
  <Card title="Our teas"
    foot={<>{teas.length} teas</>}>
    <ul>
      @for (const tea of teas; key tea.id) {
        <li>{tea.name}</li>
      }
    </ul>
  </Card>
}
```
