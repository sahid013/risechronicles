/** Big gold quote mark on a cream card. Only for public-domain works. */
export function QuoteCard({ text, cite, lang }: { text: string; cite?: string; lang?: string }) {
  return (
    <figure className="relative rotate-[-1deg] rounded-[28px] border-4 border-plum bg-cream px-6 pb-7 pt-14 shadow-[0_6px_0_var(--purple)] sm:px-10" lang={lang}>
      <svg aria-hidden="true" viewBox="0 0 64 48" className="absolute -top-7 left-6 h-16 w-20">
        <path d="M2 46V28C2 12 10 3 24 0l3 7c-8 3-12 8-12 15h11v24zM36 46V28C36 12 44 3 58 0l3 7c-8 3-12 8-12 15h11v24z" fill="#F5C242" stroke="#D99A1E" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <blockquote className="font-body text-[1.35rem] font-bold leading-snug text-plum sm:text-[1.6rem]">{text}</blockquote>
      {cite && <figcaption className="mt-4 font-ui text-base font-semibold text-plum/80">— {cite}</figcaption>}
    </figure>
  );
}
