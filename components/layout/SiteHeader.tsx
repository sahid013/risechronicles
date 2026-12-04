import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { Logo } from '@/components/brand/Logo';
import { SubscribePill } from '@/components/ui/SubscribePill';
import { getDictionary, lookup, type Locale } from '@/lib/i18n';

export function SiteHeader({ locale, current }: { locale: Locale; current?: string }) {
  const t = getDictionary(locale);
  return (
    <header className="relative z-20">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:border-[3px] focus:border-plum focus:bg-story-yellow focus:px-4 focus:py-2 focus:font-ui focus:font-semibold focus:text-plum">
        {t.nav.skip}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-4 sm:px-6">
        <Logo />
        <nav aria-label={t.nav.main} className="order-3 w-full sm:order-2 sm:w-auto">
          <ul className="scroller flex gap-1 overflow-x-auto rounded-full border-[3px] border-plum bg-cream/90 p-1 shadow-[0_3px_0_var(--purple)]" role="list">
            {siteConfig.nav.map((item) => {
              const active = current === item.href;
              return (
                <li key={item.href} className="flex-1 sm:flex-none">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`block whitespace-nowrap rounded-full px-3.5 py-2 text-center font-ui text-[0.98rem] font-semibold text-plum transition-colors ${active ? 'bg-story-yellow' : 'hover:bg-white'}`}
                  >
                    {lookup(t, item.label)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="order-2 sm:order-3">
          <SubscribePill label={t.common.subscribe} ariaLabel={`${t.common.subscribeLabel} ${t.common.opensInNewTab}`} />
        </div>
      </div>
    </header>
  );
}
