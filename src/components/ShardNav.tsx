import { useEffect, useState, type CSSProperties } from 'react';
import { PROJECTS } from './projects';
import type { ShardStop } from './useThroneScene';

const ITEM_HEIGHT = 40; // px per row; the marker math depends on it
const NEAR = 0.035; // progress distance that counts as "at" a shard

// Project indices in the order the camera passes them. Falls back to index
// order if the scene never reported stops (e.g. the GLB failed to load).
export function shardOrder(stops: (ShardStop | null)[]): number[] {
  const all = PROJECTS.map((_, i) => i);
  if (!stops.length) return all;
  return all
    .filter((i) => stops[i])
    .sort((a, b) => stops[a]!.progress - stops[b]!.progress);
}

const pageProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
};

// Transparent nav pinned to the left. A marker slides down the list as the
// camera walks the hall; clicking a shard flies the camera to it, and clicking
// the shard you're already at opens its scroll.
export function ShardNav({
  stops,
  onOpen,
}: {
  stops: (ShardStop | null)[];
  onOpen: (index: number) => void;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setProgress(pageProgress()));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const order = shardOrder(stops);
  const at = order.map((i) => stops[i]?.progress ?? 0);

  // Marker position in rows: interpolate between the stops we're between.
  let row = 0;
  if (stops.length && order.length) {
    if (progress >= at[at.length - 1]) row = order.length - 1;
    else if (progress > at[0]) {
      const k = at.findIndex((p, j) => progress >= p && progress < at[j + 1]);
      row = k + (progress - at[k]) / (at[k + 1] - at[k]);
    }
  }
  // Faint at the entrance, full once the walk reaches the first shard.
  const markerOpacity = stops.length && at[0] > 0 ? Math.min(1, 0.25 + progress / at[0]) : 0;

  // Nearest stop wins: some shards (UMBC GIS, CBT) sit closer together than
  // NEAR, and taking the last match would mark the next shard while the
  // camera is still on this one.
  let active: number | null = null;
  let nearest = NEAR;
  order.forEach((i, j) => {
    const d = Math.abs(progress - at[j]);
    if (d < nearest) {
      nearest = d;
      active = i;
    }
  });

  const go = (i: number) => {
    const stop = stops[i];
    if (!stop || active === i) {
      onOpen(i);
      return;
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: stop.progress * max, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <nav className="shard-nav" data-ui aria-label="Shards">
      <span
        className="shard-nav-marker"
        aria-hidden="true"
        style={{ transform: `translateY(${row * ITEM_HEIGHT}px)`, opacity: markerOpacity }}
      />
      <ol>
        {order.map((i) => {
          const p = PROJECTS[i];
          const isActive = active === i;
          return (
            <li key={p.title}>
              <button
                type="button"
                className={isActive ? 'is-active' : undefined}
                aria-current={isActive ? 'location' : undefined}
                title={isActive ? `Open ${p.title}` : `Go to ${p.title}`}
                onClick={() => go(i)}
                style={{ '--shard': stops[i]?.color ?? '#ffc901' } as CSSProperties}
              >
                <span className="shard-dot" aria-hidden="true" />
                <span className="shard-label">{p.title}</span>
                {isActive && <span className="shard-hint">Open</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
