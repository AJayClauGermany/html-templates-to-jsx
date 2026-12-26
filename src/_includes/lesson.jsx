export const layout = "base.jsx";

function CourseNav({ course, bySlug, current }) {
  let number = 0;
  return course.map((part) => (
    <section>
      <h2>{part.title}</h2>
      <ol start={number + 1}>
        {part.lessons.map((slug) => {
          number++;
          const lesson = bySlug.get(slug);
          const here = slug === current;
          return (
            <li>
              <a href={lesson.url} aria-current={here && "page"}>{lesson.title}</a>
              {here && <div class="sections" toc="lesson"></div>}
            </li>
          );
        })}
      </ol>
    </section>
  ));
}

export default ({ title, summary, reading = [], children, course, search, basename }) => {
  const bySlug = new Map(search.pages("lesson").map((page) => [page.basename, page]));
  const order = course.flatMap((part) => part.lessons);
  const index = order.indexOf(basename);
  if (index < 0) throw new Error(`Lesson "${basename}" is missing from _data/course.yml`);
  const part = course.find(({ lessons }) => lessons.includes(basename));
  const [previous, next] = [bySlug.get(order[index - 1]), bySlug.get(order[index + 1])];

  return (
    <div class="with-nav">
      <details class="course">
        <summary>All lessons</summary>
        <nav aria-label="Lessons">
          <CourseNav course={course} bySlug={bySlug} current={basename} />
        </nav>
      </details>
      <main id="content" class="lesson prose" data-pagefind-body>
        <article id="lesson">
          <p class="where">Lesson {index + 1} of {order.length}, {part.title}</p>
          <h1>{title}</h1>
          <p class="lede">{summary}</p>
          {children}
          {reading.length > 0 && (
            <section class="reading">
              <h2>Read more</h2>
              <ul>
                {reading.map(({ title, url, note }) => (
                  <li><a href={url}>{title}</a>{note && <span>{note}</span>}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
        <nav class="steps" aria-label="Previous and next lesson">
          {previous && <a rel="prev" href={previous.url}><span>Previous</span>{previous.title}</a>}
          {next && <a rel="next" href={next.url}><span>Next</span>{next.title}</a>}
        </nav>
      </main>
    </div>
  );
};
