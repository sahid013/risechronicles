import Link from 'next/link';
import type { ReactNode } from 'react';

/** A rounded shelf/filter chip. Purple text on cream; yellow when active. */
export function Chip({ href, active, children, lang }: { href: string; active?: boolean; children: ReactNode; lang?: string }) {
  return (
    <Link
      href={href}
      lang={lang}
      aria-current={active ? 'page' : undefined}
      className={`lift inline-flex min-h-11 items-center gap-2 rounded-full border-[3px] border-plum px-4 py-1.5 font-ui text-base font-semibold text-plum shadow-[0_3px_0_var(--purple)] ${active ? 'bg-story-yellow' : 'bg-cream hover:bg-white'}`}
    >
      {children}
    </Link>
  );
}
