import type { CSSProperties } from 'react';

export type Entry = 'pop' | 'grow' | 'fall' | 'rise' | 'none';
export type Idle = 'float' | 'sway' | 'pulse' | 'none';

interface ToyObjectProps {
  /** File name in /public/objects without ".svg". New objects need no code changes. */
  name: string;
  size?: number;
  entry?: Entry;
  idle?: Idle;
  /** Soft oval contact shadow, for objects that stand on the floor band. */
  onFloor?: boolean;
  /** Leave empty for decorative use (most cases: the title next to it says what it is). */
  alt?: string;
  /** Load immediately (above the fold). */
  priority?: boolean;
  delayMs?: number;
  className?: string;
}

/** A cute flat "toy" illustration from the object library, with entry + idle motion. */
export function ToyObject({ name, size = 120, entry = 'pop', idle = 'float', onFloor, alt = '', priority, delayMs = 0, className = '' }: ToyObjectProps) {
  const idleDelay = { animationDelay: `${(delayMs + 900) / 1000}s` } as CSSProperties;
  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      {onFloor && (
        <span
          aria-hidden="true"
          className="absolute bottom-[-4%] left-1/2 h-[12%] w-[70%] -translate-x-1/2 rounded-[50%] bg-plum/15"
        />
      )}
      <span
        className="block h-full w-full"
        data-animate={entry === 'none' ? undefined : entry}
        // Above-the-fold objects animate straight from CSS, without waiting for JavaScript.
        data-inview={priority && entry !== 'none' ? '' : undefined}
        style={{ animationDelay: `${delayMs / 1000}s` }}
      >
        <span className={`block h-full w-full ${idle === 'none' ? '' : `idle-${idle}`}`} style={idleDelay}>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG with its own animations; next/image adds nothing here */}
          <img
            src={`/objects/${name}.svg`}
            alt={alt}
            aria-hidden={alt ? undefined : true}
            width={size}
            height={size}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            className="h-full w-full select-none"
            draggable={false}
          />
        </span>
      </span>
    </span>
  );
}
