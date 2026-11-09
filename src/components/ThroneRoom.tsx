'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useThroneScene, type ShardStop } from './useThroneScene';
import { ProjectScroll } from './ProjectScroll';
import { ProjectIndex } from './ProjectIndex';
import { ShardNav, shardOrder } from './ShardNav';
import { SiteFooter } from './SiteFooter';

// Floating dust motes for the atmosphere layer. Values are derived from the
// index (not Math.random) so server and client render identically — no
// hydration mismatch.
const MOTES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 7) % 100, // spread across the width
  size: 2 + (i % 3), // 2–4px
  duration: 16 + (i % 7) * 3, // 16–34s slow drift
  delay: -(i * 2.3), // negative: stagger so they're mid-flight on load
  drift: (i % 2 ? 1 : -1) * (12 + (i % 5) * 7), // sideways sway, px
  opacity: 0.18 + (i % 4) * 0.08, // 0.18–0.42
}));

export const ThroneRoom: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  // Which project's modal is open (null = closed). This is React state so the
  // UI re-renders; the ref mirrors it so the imperative three.js click handler
  // (set up once) can read the current value without going stale.
  const [activeProject, setActiveProject] = useState<number | null>(null);
  // Loader overlay covers the black void while the GLB streams in.
  const [loading, setLoading] = useState(true);
  // Where each shard sits on the scroll path; filled once the GLB loads.
  const [stops, setStops] = useState<(ShardStop | null)[]>([]);
  const order = shardOrder(stops);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const activeRef = useRef<number | null>(null);
  const openProject = (i: number) => {
    // Remember where focus was so closing the scroll can hand it back.
    if (activeRef.current === null) {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
    }
    activeRef.current = i;
    setActiveProject(i);
  };
  const closeProject = () => {
    activeRef.current = null;
    setActiveProject(null);
    returnFocusRef.current?.focus?.();
    returnFocusRef.current = null;
  };
  // Prev / next follow the camera's walk, so they match the nav.
  const stepProject = (dir: 1 | -1) => {
    if (activeRef.current === null) return;
    const j = order.indexOf(activeRef.current);
    openProject(order[(j + dir + order.length) % order.length]);
  };

  // Keyboard: Escape closes the scroll; arrows page through shards.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeRef.current !== null) closeProject();
      } else if (activeRef.current !== null && e.key === 'ArrowRight') {
        stepProject(1);
      } else if (activeRef.current !== null && e.key === 'ArrowLeft') {
        stepProject(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // While the scroll is open: lock page scroll (it would move the camera
  // behind the modal) and put focus inside the dialog.
  useEffect(() => {
    if (activeProject === null) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    // preventScroll: the sheet wrap is clipped while it unrolls, and a plain
    // focus() would scroll it to show the seal, cutting off the sheet's top.
    closeBtnRef.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = prev;
    };
  }, [activeProject]);
  useThroneScene(containerRef, activeRef, openProject, () => setLoading(false), setStops);
  return (
    <div>
      <div
        ref={containerRef}
        style={{ width: '100vw', height: '100vh', position: 'fixed', top: '0' }}
      />

      {/* Atmosphere: a vignette that darkens the edges of the hall, plus slow
          drifting dust motes. Sits above the canvas, below the content, and
          never intercepts clicks. */}
      <div className="atmosphere" aria-hidden="true">
        <div className="vignette" />
        <div className="dust">
          {MOTES.map((m, i) => (
            <span
              key={i}
              className="mote"
              style={
                {
                  left: `${m.left}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  opacity: m.opacity,
                  animationDuration: `${m.duration}s`,
                  animationDelay: `${m.delay}s`,
                  '--drift': `${m.drift}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          backgroundColor: 'transparent',
          color: 'white',
        }}
      >
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', paddingTop: '2vh'}}>
          <div
            style={{
              backgroundImage: 'url(/banner_scroll.webp)',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              width: 'min(90vw, 650px)',
              aspectRatio: '1342 / 768',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            {/* Pulse is a CSS animation (.hero-name) so it never re-renders React. */}
            <h1
              className="hero-name"
              style={{
               fontFamily: 'var(--font-medieval), Georgia, serif',
               fontSize: 'clamp(2rem, 8vw, 70px)',
               fontWeight: 'bold',
               color: '#8B4513',
               margin: 0,
            }}
            >
            Tejas Tyagi
            </h1>
            <h2 style={{fontWeight: 'bold', fontSize: 'clamp(0.72rem, 2.4vw, 18px)', color: '#8B4513', maxWidth: '60%', textAlign: 'center', margin: '4px 0 0'}}>Software Engineer · Agents, Systems & ML</h2>
          </div>
          <div
            style={{ backgroundImage: "url('/banner_board.webp')",
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            width: 'min(92vw, 760px)',
            /* No fixed aspect ratio: the board stretches to hug its text (backgroundSize
               100% 100% makes the frame image follow), so it stays wide without the copy
               overflowing into a tall box. minHeight keeps it from collapsing when short. */
            minHeight: '280px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            gap: '2%',
            /* Percentage padding tracks the board's painted inner panel at every
               size, so the text can't leak past the frame. */
            padding: '6% 7%',
            boxSizing: 'border-box',
            }}
          >
            <h1 style={
               { color: '#FFC901',
                 fontSize: 'clamp(1.6rem, 6vw, 50px)',
                 fontFamily: 'var(--font-fraktur), Georgia, serif',
                 lineHeight: 1.05,
                 margin: 0,
                 padding: 0,
               }}>Welcome, Traveler</h1>
            <p style={
              {
                fontFamily: 'var(--font-pirata), Georgia, serif',
                fontSize: 'clamp(0.85rem, 2.6vw, 22px)',
                lineHeight: 1.3,
                margin: 0,
                marginTop: '10px',
              }
            }>
              Each glowing shard in this hall holds something I have forged.<br />
              Scroll to walk the hall, or pick a shard from the list on the left.
            </p>
          </div>
        </div>
        <div style={{ height: '80vh', width: '100vw', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        </div>
        {/* Empty scroll runway: drives the throne camera pan and gives the hero
            banners room to scroll away. Total scroll length ≈ these heights. */}
        <div style={{ height: '360vh' }} />
        <div style={{height: '360vh',}}/>
        <SiteFooter />
      </div>

      {/* Project scroll: only mounted when a prism is active. */}
      {activeProject !== null && (
        <ProjectScroll
          index={activeProject}
          onClose={closeProject}
          order={order}
          onStep={stepProject}
          closeBtnRef={closeBtnRef}
        />
      )}

      <ProjectIndex />

      {!loading && <ShardNav stops={stops} onOpen={openProject} />}

      {/* Loading veil: covers the black void until the hall is dressed. */}
      <div
        className={`realm-loader${loading ? '' : ' realm-loader--gone'}`}
        aria-hidden={!loading}
      >
        <div className="realm-loader-sub">Unsealing the hall…</div>
        <div className="realm-loader-bar">
          <span />
        </div>
      </div>
    </div>
  );
};


