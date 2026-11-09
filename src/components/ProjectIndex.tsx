import { PROJECTS } from './projects';

// Every project as plain HTML, for screen readers and crawlers: the scrolls
// only exist after a click.
export function ProjectIndex() {
  return (
    <section className="sr-only" aria-label="Projects">
      {PROJECTS.map((p) => (
        <article key={p.title}>
          <h2>{p.title}</h2>
          {(p.tagline ?? p.role) && <p>{p.tagline ?? p.role}</p>}
          {p.description.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          {p.highlights && (
            <ul>
              {p.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
          {p.stack && <p>Stack: {p.stack.join(', ')}</p>}
          {p.code && <a href={p.code}>{p.title} source code</a>}
        </article>
      ))}
    </section>
  );
}
