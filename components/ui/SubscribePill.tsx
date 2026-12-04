import { siteConfig } from '@/config/site';

/** The only place YouTube red is allowed. Bell rings gently (off with reduced motion). */
export function SubscribePill({ label, ariaLabel, size = 'md', className = '' }: { label: string; ariaLabel: string; size?: 'md' | 'lg'; className?: string }) {
  const big = size === 'lg';
  return (
    <a
      href={siteConfig.youtube.subscribeUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={`inline-flex min-h-12 items-center gap-2.5 rounded-full border-[3px] border-plum bg-yt font-ui font-bold text-white shadow-[0_4px_0_var(--purple)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--purple)] active:translate-y-0.5 ${big ? 'px-7 py-3 text-[1.35rem]' : 'px-5 py-2 text-[1.2rem]'} ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`bell ${big ? 'h-7 w-7' : 'h-6 w-6'}`}>
        <path d="M12 3c-3.3 0-5.5 2.4-5.5 5.8v3.6L4.8 15v1.2h14.4V15l-1.7-2.6V8.8C17.5 5.4 15.3 3 12 3z" fill="#FFD21F" />
        <circle cx="12" cy="18.6" r="2" fill="#FFD21F" />
        <path d="M9 7.5c.6-1 1.5-1.6 2.6-1.8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </svg>
      <span>{label}</span>
    </a>
  );
}
