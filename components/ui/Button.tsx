import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'cream' | 'purple';

const VARIANTS: Record<Variant, string> = {
  // Purple text on yellow: the primary call to action.
  primary: 'bg-story-yellow text-plum',
  cream: 'bg-cream text-plum',
  purple: 'bg-plum text-cream border-plum',
};

export const buttonClass = (variant: Variant = 'primary', extra = '') =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[3px] border-plum px-5 py-2.5 font-ui text-[1.05rem] font-semibold leading-tight shadow-[0_4px_0_var(--purple)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--purple)] active:translate-y-0.5 active:shadow-[0_1px_0_var(--purple)] ${VARIANTS[variant]} ${extra}`;

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
  external?: boolean;
  ariaLabel?: string;
}

export function ButtonLink({ href, variant = 'primary', className = '', children, external, ariaLabel }: ButtonLinkProps) {
  const cls = buttonClass(variant, className);
  if (external || /^https?:|^mailto:/.test(href)) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
