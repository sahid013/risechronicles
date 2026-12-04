import type { ReactNode } from 'react';

/** The mint floor band that heroes and book headers end in. */
export function FloorBand({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <div className={`floor-band h-14 sm:h-20 ${className}`}>{children}</div>;
}
