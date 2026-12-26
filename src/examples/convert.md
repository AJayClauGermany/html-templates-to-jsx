---
title: The whole page, before and after
data:
  shop: { name: Leaf & Co }
  teas:
    - { id: 1, name: Sencha, price: 8, url: /sencha, stock: 3, tags: [green, japan] }
    - { id: 2, name: Assam, price: 6.5, url: /assam, stock: 0, tags: [black] }
expect: |
  <header><a href="/">Leaf &amp; Co</a></header>
  <main>
    <h1>2 teas</h1>
    <ul class="grid">
      <li class="card">
        <a href="/sencha">Sencha</a>
        <p>£8.00</p>
        <p class="tags">green, japan</p>
      </li>
      <li class="card is-sold-out">
        <a href="/assam">Assam</a>
        <p>Sold out</p>
        <p class="tags">black</p>
      </li>
    </ul>
  </main>
---
```jinja file=layout.html
<header>
  <a href="/">{{ shop.name }}</a>
</header>
<main>{% block content %}{% endblock %}</main>
```
```jinja file=card.html
<li class="card{% if tea.stock == 0 %} is-sold-out{% endif %}">
  <a href="{{ tea.url }}">{{ tea.name }}</a>
  {% if tea.stock > 0 %}
    <p>£{{ "%.2f" | format(tea.price) }}</p>
  {% else %}
    <p>Sold out</p>
  {% endif %}
  <p class="tags">{{ tea.tags | join(", ") }}</p>
</li>
```
```jinja file=page.html main
{% extends "layout.html" %}
{% block content %}
  {# The shop's front page #}
  <h1>{{ teas | length }} teas</h1>
  <ul class="grid">
    {% for tea in teas %}
      {% include "card.html" %}
    {% endfor %}
  </ul>
{% endblock %}
```

```react
function Layout({ shop, children }) {
  return (
    <>
      <header>
        <a href="/">{shop.name}</a>
      </header>
      <main>{children}</main>
    </>
  );
}

function Card({ tea }) {
  const soldOut = tea.stock === 0;

  return (
    <li className={soldOut ? "card is-sold-out" : "card"}>
      <a href={tea.url}>{tea.name}</a>
      {soldOut ? (
        <p>Sold out</p>
      ) : (
        <p>£{tea.price.toFixed(2)}</p>
      )}
      <p className="tags">{tea.tags.join(", ")}</p>
    </li>
  );
}

export default function Page({ shop, teas }) {
  return (
    <Layout shop={shop}>
      {/* The shop's front page */}
      <h1>{teas.length} teas</h1>
      <ul className="grid">
        {teas.map((tea) => (
          <Card key={tea.id} tea={tea} />
        ))}
      </ul>
    </Layout>
  );
}
```
