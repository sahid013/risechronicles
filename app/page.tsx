import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Character } from '@/components/brand/Character';
import { ChapterHeader } from '@/components/brand/ChapterHeader';
import { FloorBand } from '@/components/brand/FloorBand';
import { Rays } from '@/components/brand/Rays';
import { ToyObject } from '@/components/brand/ToyObject';
import { NextStoryPoll } from '@/components/engage/NextStoryPoll';
import { StudyNotesForm } from '@/components/engage/StudyNotesForm';
import { SiteShell } from '@/components/layout/SiteShell';
import { Section } from '@/components/layout/Section';
import { EmptyState } from '@/components/story/EmptyState';
import { LessonCarousel } from '@/components/story/LessonCarousel';
import { LiteYouTube } from '@/components/story/LiteYouTube';
import { StoryGrid } from '@/components/story/StoryGrid';
import { buttonClass, ButtonLink } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { HouseText } from '@/components/ui/HouseText';
import { SubscribePill } from '@/components/ui/SubscribePill';
import { siteConfig } from '@/config/site';
import { getStoryRepository } from '@/lib/data';
import { fill, getDictionary, loc } from '@/lib/i18n';
import { cardLabels, formLabels, pollLabels } from '@/lib/labels';
import { hasBangla, pickFeatured, primaryVideo, toCardData } from '@/lib/stories';

// Turn on ISR later with one line, e.g.: export const revalidate = 3600;

const HOME_GRID_LIMIT = 6;

export default async function HomePage() {
  const locale = 'en' as const;
  const t = getDictionary(locale);
  const repo = await getStoryRepository();
  const [stories, categories] = await Promise.all([repo.listStories(), repo.listCategories()]);
  const featured = pickFeatured(stories);
  const featuredVideo = featured ? primaryVideo(featured, locale) : null;
  const shortsCount = stories.filter((s) => s.videos.some((v) => v.format === 'short')).length;
  const banglaCount = stories.filter(hasBangla).length;
  const subscribeAria = `${t.common.subscribeLabel} ${t.common.opensInNewTab}`;
  const headlineLines = t.hero.headline.split(/(?<=[.।])\s+/);

  const lessons = stories.map((s) => ({
    text: loc(s.lessons[0]?.title, locale),
    storyTitle: loc(s.title, locale),
    href: `/stories/${s.slug}#lessons`,
    color: s.color,
    object: s.object,
  }));

  return (
    <SiteShell locale={locale} current="/">
      {/* ───── Hero ───── */}
      <section aria-labelledby="hero-title" className="relative mt-6 sm:mt-10">
        <div className="mx-auto grid max-w-6xl items-end gap-8 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="pb-8 lg:pb-14">
            <p className="inline-block -rotate-2 rounded-full border-4 border-plum bg-white px-4 py-1 font-ui text-sm font-bold tracking-wide text-plum shadow-[0_3px_0_var(--purple)]">
              ★ {t.hero.badge}
            </p>
            <HouseText as="h1" id="hero-title" size="hero" className="mt-5">
              {headlineLines.map((line, i) => (
                <span key={line} className="block" style={i === headlineLines.length - 1 ? ({ color: 'var(--yellow)' } as CSSProperties) : undefined}>
                  {line}
                </span>
              ))}
            </HouseText>
            <p className="prose-read mt-6 max-w-xl text-[1.15rem]">{t.hero.subline}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {featured ? (
                <Link href={`/stories/${featured.slug}#watch`} className={buttonClass('primary')}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
                  {t.hero.watchLatest}
                </Link>
              ) : (
                <ButtonLink href={siteConfig.youtube.channelUrl} external>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
                  {t.hero.watchChannel}
                </ButtonLink>
              )}
              <SubscribePill label={t.common.subscribe} ariaLabel={subscribeAria} />
            </div>
          </div>

          {/* Illustration: an open toy book on the floor, light rising, objects floating out. */}
          <div className="relative z-10 mx-auto -mb-9 h-[300px] w-full max-w-[460px] sm:-mb-12 sm:h-[380px]" aria-hidden="true">
            <span className="absolute inset-x-[-10%] bottom-9 top-0 overflow-hidden sm:bottom-12">
              <Rays className="absolute bottom-0 left-1/2 h-[130%] w-[130%] -translate-x-1/2 translate-y-[45%] opacity-90" />
            </span>
            {siteConfig.heroObjects.map((name, i) => {
              const pos = [
                { left: '6%', bottom: '58%', fx: '-6px', fy: '-14px' },
                { left: '28%', bottom: '76%', fx: '0px', fy: '-10px' },
                { left: '56%', bottom: '74%', fx: '4px', fy: '-12px' },
                { left: '70%', bottom: '58%', fx: '6px', fy: '-14px' },
              ][i % 4]!;
              return (
                <span
                  key={name}
                  className="float-out absolute"
                  style={{ left: pos.left, bottom: pos.bottom, animationDelay: `${0.5 + i * 0.18}s`, '--fx': pos.fx, '--fy': pos.fy } as CSSProperties}
                >
                  <ToyObject name={name} size={i % 2 ? 78 : 70} entry="none" idle={i % 2 ? 'sway' : 'float'} delayMs={i * 400} priority />
                </span>
              );
            })}
            <span className="absolute bottom-[-6px] left-1/2 -translate-x-1/2">
              <ToyObject name="open-book" size={230} entry="grow" idle="none" onFloor priority />
            </span>
            <span className="absolute bottom-[-6px] right-[-4%] hidden sm:block">
              <Character name="student" height={250} priority />
            </span>
          </div>
        </div>
        <FloorBand />
      </section>

      {/* ───── Featured video ───── */}
      {featured && featuredVideo ? (
        <Section labelledBy="featured-title">
          <ChapterHeader badge={t.home.featuredBadge} title={loc(featured.title, locale)} id="featured-title" object={featured.object} color={featured.color}>
            <p className="prose-read mt-3 max-w-2xl">{loc(featured.hook, locale)}</p>
          </ChapterHeader>
          <div className="mt-8">
            <LiteYouTube id={featuredVideo.youtubeId} title={featuredVideo.title} playLabel={fill(t.common.playVideo, { title: featuredVideo.title })} thumbnail={featuredVideo.thumbnail} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`/stories/${featured.slug}`}>{t.common.readTheSummary} →</ButtonLink>
          </div>
        </Section>
      ) : null}

      {/* ───── Shelves ───── */}
      <Section labelledBy="shelves-title">
        <ChapterHeader badge={t.home.shelvesBadge} title={t.home.shelvesTitle} id="shelves-title" object="book-cover" color="#7CB8FF" objectSize={96} />
        <nav aria-label={t.shelves.label} className="mt-8">
          <ul className="flex flex-wrap gap-3" role="list">
            {categories.map((c) => (
              <li key={c.id}>
                <Chip href={`/stories?shelf=${c.id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/objects/${c.object}.svg`} alt="" width={28} height={28} loading="lazy" className="h-7 w-7" />
                  {loc(c.label, locale)}
                  <span className="rounded-full bg-plum px-2 py-0.5 text-xs text-cream">{c.count}</span>
                </Chip>
              </li>
            ))}
            <li>
              <Chip href="/stories?format=short">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/objects/alarm-clock.svg" alt="" width={28} height={28} loading="lazy" className="h-7 w-7" />
                {t.shelves.shorts}
                <span className="rounded-full bg-plum px-2 py-0.5 text-xs text-cream">{shortsCount}</span>
              </Chip>
            </li>
            <li>
              <Chip href="/stories?lang=bn" lang="bn">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/objects/open-book.svg" alt="" width={28} height={28} loading="lazy" className="h-7 w-7" />
                {t.shelves.bangla}
                <span className="rounded-full bg-plum px-2 py-0.5 text-xs text-cream">{banglaCount}</span>
              </Chip>
            </li>
          </ul>
        </nav>
      </Section>

      {/* ───── Story grid ───── */}
      <Section labelledBy="grid-title">
        <ChapterHeader badge={t.home.gridBadge} title={t.home.gridTitle} id="grid-title" object="open-book" color="#5CCFB8" objectSize={96} />
        <div className="mt-8">
          {stories.length ? (
            <>
              <StoryGrid stories={stories.slice(0, HOME_GRID_LIMIT).map((s) => toCardData(s, locale))} labels={cardLabels(t)} />
              {stories.length > HOME_GRID_LIMIT && (
                <div className="mt-8 text-center">
                  <ButtonLink href="/stories" variant="cream">
                    {fill(t.home.seeAll, { n: stories.length })} →
                  </ButtonLink>
                </div>
              )}
            </>
          ) : (
            <EmptyState as="h3" title={t.empty.title} text={t.empty.text} subscribe={t.common.subscribe} subscribeAria={subscribeAria} />
          )}
        </div>
      </Section>

      {/* ───── The lesson that matters ───── */}
      {lessons.length > 0 && (
        <Section labelledBy="lessons-title">
          <ChapterHeader badge={t.home.lessonsBadge} title={t.home.lessonsTitle} id="lessons-title" object="light-bulb" color="#FFC94A" objectSize={96}>
            <p className="prose-read mt-3">{t.home.lessonsIntro}</p>
          </ChapterHeader>
          <div className="mt-8">
            <LessonCarousel lessons={lessons} labels={{ prev: t.home.prevLesson, next: t.home.nextLesson, from: t.home.lessonFrom, region: t.home.lessonsTitle }} />
          </div>
        </Section>
      )}

      {/* ───── Free study notes ───── */}
      <Section labelledBy="notes-title">
        <div className="relative overflow-hidden rounded-[30px] border-4 border-plum bg-cream p-6 shadow-[0_6px_0_var(--purple)] sm:p-10">
          <ChapterHeader badge={t.home.notesBadge} title={t.home.notesTitle} id="notes-title" object="quote-card" color="#FF9E7A" objectSize={96}>
            <p className="mt-3 font-ui text-xl font-semibold text-plum">{t.home.notesText}</p>
            <p className="prose-read mt-1 text-base">{t.home.notesSmall}</p>
          </ChapterHeader>
          <div className="mt-6">
            <StudyNotesForm source="home" locale={locale} labels={formLabels(t)} />
          </div>
        </div>
      </Section>

      {/* ───── Poll ───── */}
      <Section labelledBy="poll-title">
        <ChapterHeader badge={t.home.pollBadge} title={t.home.pollTitle} id="poll-title" object="crown" color="#B59CFF" objectSize={96}>
          <p className="prose-read mt-3">{t.home.pollIntro}</p>
        </ChapterHeader>
        <div className="mt-8">
          <NextStoryPoll
            pollId={siteConfig.poll.id}
            options={siteConfig.poll.options.map((o) => ({ id: o.id, label: loc(o.label, locale), object: o.object }))}
            labels={pollLabels(t)}
          />
        </div>
      </Section>
    </SiteShell>
  );
}
