import type { ReactNode } from 'react';

/** Small info badge: purple on cream (or purple on yellow when highlighted). Always AA readable. */
export function Badge({ children, tone = 'cream', className = '' }: { children: ReactNode; tone?: 'cream' | 'yellow' | 'white'; className?: string }) {
  const bg = tone === 'yellow' ? 'bg-story-yellow' : tone === 'white' ? 'bg-white' : 'bg-cream';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border-2 border-plum px-2.5 py-0.5 font-ui text-sm font-semibold text-plum ${bg} ${className}`}>
      {children}
    </span>
  );
}
