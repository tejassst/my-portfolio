import type { RefObject } from 'react';
import { PROJECTS } from './projects';

// Project scroll: the modal for one shard. Clicking the dim backdrop closes
// it; stopPropagation on the scroll keeps inside-clicks from closing it.
export function ProjectScroll({
  index,
  order,
  onClose,
  onStep,
  closeBtnRef,
}: {
  index: number;
  order: number[]; // shard sequence for prev / next
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  const p = PROJECTS[index];
  const j = order.indexOf(index);
  const prev = PROJECTS[order[(j - 1 + order.length) % order.length]];
  const next = PROJECTS[order[(j + 1) % order.length]];
  return (
    <div className="scroll-backdrop" data-ui onClick={onClose}>
      <div
        className="scroll"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scroll-heading"
        onClick={(e) => e.stopPropagation()}
      >
        <ScrollRoll edge="top" />
        {/* The wrap animates its max-height open, so the sheet
            unrolls and the bottom roll travels down with it. */}
        <div className="scroll-sheet-wrap">
          <div className="scroll-sheet">
            {/* Wax seal close button, pinned to the sheet so it never scrolls away. */}
            <button
              ref={closeBtnRef}
              className="scroll-close"
              onClick={onClose}
              aria-label="Close"
            >
              <span aria-hidden="true">✕</span>
            </button>
            <div className="scroll-parchment">
              {p.kind === 'about' ? (
                <div className="about">
                  <div className="about-portrait-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="about-portrait" src={p.image} alt={p.title} />
                  </div>
                  <h2 className="about-name" id="scroll-heading">{p.title}</h2>
                  {p.role && <p className="about-role">{p.role}</p>}
                  <div className="scroll-rule" />
                  <div className="about-text">
                    {p.description
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                  </div>
                  {p.skills && (
                    <div className="about-skills">
                      {p.skills.map((group) => (
                        <div className="about-skill-group" key={group.category}>
                          <h3 className="about-skill-cat">{group.category}</h3>
                          <div className="about-tags">
                            {group.items.map((skill) => (
                              <span className="about-tag" key={skill}>
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {p.socials && (
                    <div className="about-socials">
                      {p.socials.map((s) => (
                        <a
                          className="about-social"
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={s.label}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.icon} alt="" />
                          <span>{s.label}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <h2 className="scroll-title" id="scroll-heading">{p.title}</h2>
                  {p.tagline && <p className="scroll-tagline">{p.tagline}</p>}
                  <div className="scroll-rule" />
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="scroll-img" src={p.image} alt={p.title} />
                  )}
                  <div className="scroll-text">
                    {p.description.split('\n\n').map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                  {p.highlights && (
                    <ul className="scroll-highlights">
                      {p.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                  {p.stack && (
                    <div className="scroll-stack">
                      {p.stack.map((s) => (
                        <span className="scroll-tag" key={s}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="scroll-actions">
                    {p.live && (
                      <a className="scroll-btn seal" href={p.live} target="_blank" rel="noreferrer">
                        Live
                      </a>
                    )}
                    {p.code && (
                      <a className="scroll-btn ghost" href={p.code} target="_blank" rel="noreferrer">
                        Code
                      </a>
                    )}
                  </div>
                </>
              )}
              {/* Page through every shard without hunting for the next prism. */}
              <nav className="scroll-pager" aria-label="Other shards">
                <button type="button" onClick={() => onStep(-1)}>
                  ← {prev.title}
                </button>
                <button type="button" onClick={() => onStep(1)}>
                  {next.title} →
                </button>
              </nav>
            </div>
          </div>
        </div>
        <ScrollRoll edge="bottom" />
      </div>
    </div>
  );
}

// A rolled-up end of the scroll: a paper cylinder on a dowel with turned knobs.
function ScrollRoll({ edge }: { edge: 'top' | 'bottom' }) {
  return (
    <div className={`scroll-roll scroll-roll--${edge}`} aria-hidden="true">
      <span className="scroll-handle scroll-handle--left" />
      <span className="scroll-handle scroll-handle--right" />
    </div>
  );
}
