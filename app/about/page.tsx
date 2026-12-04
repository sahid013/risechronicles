import type { Metadata } from 'next';
import { Character } from '@/components/brand/Character';
import { ChapterHeader } from '@/components/brand/ChapterHeader';
import { FloorBand } from '@/components/brand/FloorBand';
import { ToyObject } from '@/components/brand/ToyObject';
import { Section } from '@/components/layout/Section';
import { SiteShell } from '@/components/layout/SiteShell';
import { HouseText } from '@/components/ui/HouseText';
import { SubscribePill } from '@/components/ui/SubscribePill';
import { getDictionary } from '@/lib/i18n';

const t = getDictionary('en');

export const metadata: Metadata = {
  title: t.meta.aboutTitle,
  description: t.meta.aboutDescription,
  alternates: { canonical: '/about' },
  openGraph: { title: t.meta.aboutTitle, description: t.meta.aboutDescription, url: '/about' },
};

const steps = [
  { n: 1, title: t.about.stepScript, text: t.about.stepScriptText, object: 'quote-card' },
  { n: 2, title: t.about.stepVoice, text: t.about.stepVoiceText, object: 'subscribe-button' },
  { n: 3, title: t.about.stepAnimation, text: t.about.stepAnimationText, object: 'growth-chart' },
];

export default function AboutPage() {
  const subscribeAria = `${t.common.subscribeLabel} ${t.common.opensInNewTab}`;
  return (
    <SiteShell locale="en" current="/about">
      <section aria-labelledby="about-title" className="relative mt-10">
        <div className="mx-auto grid max-w-6xl items-end gap-6 px-4 sm:px-6 md:grid-cols-[1.4fr_1fr]">
          <div className="pb-10">
            <ChapterHeader as="h1" badge={t.about.badge} title={t.about.title} id="about-title" size="xl" priority>
              <p className="prose-read mt-5 max-w-2xl text-[1.15rem]">{t.about.intro}</p>
            </ChapterHeader>
          </div>
          <div className="flex items-end justify-center gap-3" aria-hidden="true">
            <Character name="storyteller" height={270} priority />
            <ToyObject name="open-book" size={120} entry="grow" idle="float" onFloor priority />
            <Character name="reader" height={240} priority />
          </div>
        </div>
        <FloorBand />
      </section>

      <Section labelledBy="who-title">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-[28px] border-4 border-plum bg-cream p-6 shadow-[0_6px_0_var(--purple)] sm:p-8">
            <ChapterHeader badge={t.about.whoBadge} title={t.about.whoTitle} id="who-title" size="md" color="#5CCFB8" />
            <p className="prose-read mt-4">{t.about.whoText}</p>
          </div>
          <div className="rounded-[28px] border-4 border-plum bg-cream p-6 shadow-[0_6px_0_var(--purple)] sm:p-8">
            <ChapterHeader badge={t.about.whyBadge} title={t.about.whyTitle} id="why-title" size="md" color="#FF9E7A" />
            <p className="prose-read mt-4">{t.about.whyText}</p>
          </div>
        </div>
      </Section>

      <Section labelledBy="for-title">
        <ChapterHeader badge={t.about.forBadge} title={t.about.forTitle} id="for-title" object="apple" color="#7FDC6A" objectSize={96} />
        <ul className="mt-8 grid gap-4 sm:grid-cols-3" role="list">
          {[
            { text: t.about.forStudents, object: 'habit-calendar' },
            { text: t.about.forLearners, object: 'open-book' },
            { text: t.about.forEveryone, object: 'treasure-chest' },
          ].map((it) => (
            <li key={it.object} className="flex items-center gap-4 rounded-[22px] border-4 border-plum bg-white p-5 shadow-[0_4px_0_var(--purple)]">
              <ToyObject name={it.object} size={64} entry="pop" idle="none" />
              <p className="font-ui text-lg font-semibold leading-snug text-plum">{it.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="how-title">
        <ChapterHeader badge={t.about.howBadge} title={t.about.howTitle} id="how-title" object="light-bulb" color="#B59CFF" objectSize={96} />
        <ol className="mt-8 grid gap-5 md:grid-cols-3" role="list">
          {steps.map((s, i) => (
            <li key={s.n} className="relative rounded-[24px] border-4 border-plum bg-cream p-6 shadow-[0_5px_0_var(--purple)]" data-animate="rise" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-center justify-between gap-3">
                <HouseText as="span" size="lg" fill="yellow" className="leading-none">
                  {s.n}
                </HouseText>
                <ToyObject name={s.object} size={72} entry="none" idle={i % 2 ? 'sway' : 'float'} />
              </div>
              <h3 className="mt-3 font-ui text-2xl font-semibold text-plum">{s.title}</h3>
              <p className="prose-read mt-2">{s.text}</p>
              {i < steps.length - 1 && (
                <span aria-hidden="true" className="absolute -right-5 top-1/2 hidden -translate-y-1/2 font-ui text-3xl font-bold text-plum md:block">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="cta-title">
        <div className="relative overflow-hidden rounded-[32px] border-4 border-plum bg-story-yellow p-8 text-center shadow-[0_8px_0_var(--purple)] sm:p-12">
          <span aria-hidden="true" className="backdrop__dots" />
          <div className="relative flex flex-col items-center gap-5">
            <ToyObject name="subscribe-button" size={130} entry="pop" idle="none" />
            <HouseText as="h2" id="cta-title" size="xl">
              {t.about.ctaTitle}
            </HouseText>
            <p className="max-w-xl font-ui text-xl font-semibold text-plum">{t.about.ctaText}</p>
            <SubscribePill size="lg" label={t.common.subscribe} ariaLabel={subscribeAria} />
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
