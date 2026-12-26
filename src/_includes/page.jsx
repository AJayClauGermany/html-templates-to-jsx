export const layout = "base.jsx";

export default ({ title, summary, children }) => (
  <main id="content" class="page prose" data-pagefind-body>
    <h1>{title}</h1>
    {summary && <p class="lede">{summary}</p>}
    {children}
  </main>
);
