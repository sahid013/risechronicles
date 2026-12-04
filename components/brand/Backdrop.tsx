import type { CSSProperties } from 'react';
import { siteConfig } from '@/config/site';
import { storySky } from '@/lib/color';

const [white, butter, ice, rose] = siteConfig.colors.blobs;

/** 6 big soft blobs drifting slowly left and right. Positions in % of the viewport. */
const BLOBS = [
  { c: white, x: -8, y: 4, s: 46, d: 64, drift: 7 },
  { c: butter, x: 58, y: -6, s: 42, d: 78, drift: -6 },
  { c: ice, x: 24, y: 36, s: 54, d: 90, drift: 8 },
  { c: rose, x: 72, y: 46, s: 40, d: 70, drift: -7 },
  { c: white, x: -10, y: 66, s: 44, d: 84, drift: 6 },
  { c: butter, x: 50, y: 82, s: 46, d: 96, drift: -5 },
];

/**
 * The bright "light theme" backdrop from the videos: sky gradient, soft blobs
 * and a faint dot grid. On a book page, pass `tint` to colour the sky with
 * the book's story colour.
 */
export function Backdrop({ tint }: { tint?: string }) {
  const sky = tint ? storySky(tint) : siteConfig.colors.sky;
  const style = { '--sky-1': sky[0], '--sky-2': sky[1], '--sky-3': sky[2] } as CSSProperties;
  return (
    <div className="backdrop" style={style} aria-hidden="true">
      {BLOBS.map((b, i) => (
        <span
          key={i}
          className="backdrop__blob"
          style={
            {
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.s}vmax`,
              height: `${b.s * 0.8}vmax`,
              '--blob': b.c,
              '--dur': `${b.d}s`,
              '--drift': `${b.drift}vw`,
              animationDelay: `${-i * 9}s`,
            } as CSSProperties
          }
        />
      ))}
      <span className="backdrop__dots" />
    </div>
  );
}
