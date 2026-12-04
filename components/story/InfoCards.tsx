import type { CSSProperties } from 'react';

/** Small cards for characters (novels, plays) or key ideas (non-fiction). */
export function InfoCards({ items, color }: { items: { title: string; body: string }[]; color: string }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
      {items.map((it, i) => (
        <li key={i} className="rounded-[22px] border-4 border-plum bg-cream p-5 shadow-[0_4px_0_var(--purple)]" style={{ '--story': color } as CSSProperties}>
          <h3 className="flex items-center gap-2 font-ui text-lg font-semibold text-plum">
            <span aria-hidden="true" className="inline-block h-4 w-4 shrink-0 rounded-full border-2 border-plum" style={{ background: color }} />
            {it.title}
          </h3>
          <p className="mt-2 font-body text-[1.02rem] leading-relaxed text-plum/85">{it.body}</p>
        </li>
      ))}
    </ul>
  );
}
