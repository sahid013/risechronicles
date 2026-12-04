import type { ReactNode } from 'react';

export function Section({ children, id, labelledBy, className = '' }: { children: ReactNode; id?: string; labelledBy?: string; className?: string }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`mx-auto mt-20 max-w-6xl scroll-mt-6 px-4 sm:mt-24 sm:px-6 ${className}`}>
      {children}
    </section>
  );
}
