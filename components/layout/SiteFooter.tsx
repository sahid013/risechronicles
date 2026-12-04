import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { ToyObject } from '@/components/brand/ToyObject';
import { HouseText } from '@/components/ui/HouseText';
import { SubscribePill } from '@/components/ui/SubscribePill';
import { fill, getDictionary, loc, lookup, type Locale } from '@/lib/i18n';

/** Copy of the video end screen, then the purple footer. */
export function SiteFooter({ locale, lineup }: { locale: Locale; lineup: string[] }) {
  const t = getDictionary(locale);
  const year = new Date().getFullYear();
  const socials = [
    { href: siteConfig.social.youtube, label: t.footer.youtube },
    { href: siteConfig.social.facebook, label: t.footer.facebook },
  ].filter((s) => s.href);

  return (
    <footer className="mt-24">
      <section aria-labelledby="end-screen-q" className="relative">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 text-center sm:px-6">
          <HouseText as="h2" id="end-screen-q" size="xl" fill="yellow">
            {t.footer.question}
          </HouseText>
          <div className="relative max-w-md rounded-[26px] border-4 border-plum bg-white px-6 py-4 shadow-[0_5px_0_var(--purple)]">
            <p className="font-ui text-lg font-semibold text-plum">💬 {t.footer.bubble}</p>
            <span aria-hidden="true" className="absolute -bottom-[18px] left-10 h-0 w-0 border-x-[14px] border-t-[18px] border-x-transparent border-t-plum" />
            <span aria-hidden="true" className="absolute -bottom-[11px] left-[44px] h-0 w-0 border-x-[10px] border-t-[13px] border-x-transparent border-t-white" />
          </div>
          <SubscribePill size="lg" label={t.common.subscribe} ariaLabel={`${t.common.subscribeLabel} ${t.common.opensInNewTab}`} />
          <ul className="mt-4 flex flex-wrap items-end justify-center gap-x-2 gap-y-4 sm:gap-x-5" role="list" aria-hidden="true">
            {lineup.map((name, i) => (
              <li key={name}>
                <ToyObject name={name} size={64} entry="pop" idle={i % 2 ? 'sway' : 'float'} delayMs={i * 90} onFloor />
              </li>
            ))}
          </ul>
        </div>
        <div className="floor-band mt-2 h-10" aria-hidden="true" />
      </section>

      <div className="bg-plum text-cream">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2" aria-label={`${siteConfig.name} home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/objects/open-book.svg" alt="" width={48} height={48} loading="lazy" className="h-12 w-12" />
              <span className="font-ui text-2xl font-bold uppercase tracking-wide text-story-yellow">{siteConfig.name}</span>
            </Link>
            <p className="mt-4 max-w-sm font-ui text-lg font-semibold">{loc(siteConfig.tagline, locale)}</p>
            <p className="mt-2 max-w-sm font-body text-cream/85">{loc(siteConfig.positioning, locale)}</p>
          </div>
          <nav aria-label={t.footer.explore}>
            <h2 className="font-ui text-base font-semibold text-story-yellow">{t.footer.explore}</h2>
            <ul className="mt-3 space-y-2" role="list">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="font-ui font-semibold text-cream underline-offset-4 hover:underline">
                    {lookup(t, item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="font-ui text-base font-semibold text-story-yellow">{t.footer.follow}</h2>
            <ul className="mt-3 space-y-2" role="list">
              {socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer me" className="font-ui font-semibold text-cream underline-offset-4 hover:underline">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="border-t border-cream/15 px-4 py-5 text-center font-ui text-sm text-cream/80">{fill(t.footer.rights, { year })}</p>
      </div>
    </footer>
  );
}
