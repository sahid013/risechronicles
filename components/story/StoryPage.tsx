import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ChapterHeader } from '@/components/brand/ChapterHeader';
import { FloorBand } from '@/components/brand/FloorBand';
import { Rays } from '@/components/brand/Rays';
import { ToyObject } from '@/components/brand/ToyObject';
import { StudyNotesForm } from '@/components/engage/StudyNotesForm';
import { Section } from '@/components/layout/Section';
import { SiteShell } from '@/components/layout/SiteShell';
import { Badge } from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import { ChapterBadge } from '@/components/ui/ChapterBadge';
import { HouseText } from '@/components/ui/HouseText';
import { JsonLd } from '@/components/ui/JsonLd';
import { SubscribePill } from '@/components/ui/SubscribePill';
import { fill, formatNumber, getDictionary, loc, type Locale } from '@/lib/i18n';
import { formLabels, cardLabels } from '@/lib/labels';
import type { Story } from '@/lib/schema/story';
import { bookLd, breadcrumbLd, videoLd } from '@/lib/seo';
import { categoryLabel, durationLabel, hasBangla, primaryVideo, shortsOf, storyPath, toCardData, youtubeWatchUrl } from '@/lib/stories';
import { CaptionHighlight } from './CaptionHighlight';
import { InfoCards } from './InfoCards';
import { LessonCards } from './LessonCards';
import { LiteYouTube } from './LiteYouTube';
import { QuoteCard } from './QuoteCard';
import { StoryCard } from './StoryCard';

/** The full book page. Rendered for English and, when it exists, the Bangla version. */
export function StoryPage({ story, locale, next }: { story: Story; locale: Locale; next: Story | null }) {
  const t = getDictionary(locale);
  const L = (v: Parameters<typeof loc>[0]) => loc(v, locale);
  const title = L(story.title);
  const author = L(story.author);
  const video = primaryVideo(story, locale);
  const shorts = shortsOf(story, locale).length ? shortsOf(story, locale) : shortsOf(story);
  const duration = durationLabel(video.durationSec, locale);
  const bangla = hasBangla(story);
  const subscribeAria = `${t.common.subscribeLabel} ${t.common.opensInNewTab}`;
  const colorVar = { '--story': story.color } as CSSProperties;
  const people = story.characters?.length
    ? { badge: t.story.charactersBadge, title: t.story.charactersTitle, items: story.characters.map((c) => ({ title: L(c.name), body: L(c.description) })) }
    : story.keyIdeas?.length
      ? { badge: t.story.ideasBadge, title: t.story.ideasTitle, items: story.keyIdeas.map((k) => ({ title: L(k.title), body: L(k.body) })) }
      : null;
  const showQuote = story.publicDomain && story.quote;
  const crumbs = [
    { name: t.story.breadcrumbHome, path: '/' },
    { name: t.story.breadcrumbStories, path: '/stories' },
    { name: title, path: storyPath(story.slug, locale) },
  ];

  return (
    <SiteShell locale={locale} tint={story.color} current="/stories">
      <JsonLd data={[bookLd(story, locale), ...story.videos.filter((v) => v.language === locale || v === video).map((v) => videoLd(v, story, locale)), breadcrumbLd(crumbs)]} />

      {/* ───── Book header (chapter screen) ───── */}
      <section aria-labelledby="book-title" className="relative mt-6" style={colorVar}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 font-ui text-sm font-semibold text-plum" role="list">
              {crumbs.map((c, i) => (
                <li key={c.path} className="flex items-center gap-1.5">
                  {i < crumbs.length - 1 ? (
                    <>
                      <Link href={c.path} className="underline decoration-2 underline-offset-4 hover:decoration-[var(--yellow)]">
                        {c.name}
                      </Link>
                      <span aria-hidden="true">›</span>
                    </>
                  ) : (
                    <span aria-current="page" className="line-clamp-1">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-6 grid items-end gap-6 md:grid-cols-[1.5fr_1fr]">
            <div className="pb-8">
              <ChapterBadge color={story.color}>{categoryLabel(story.category, locale)}</ChapterBadge>
              <HouseText as="h1" id="book-title" size="xl" className="mt-4">
                {title}
              </HouseText>
              <p className="mt-4 font-ui text-xl font-semibold text-plum">{fill(t.common.by, { author })}</p>
              <p className="prose-read mt-3 max-w-2xl">{L(story.hook)}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="white">{categoryLabel(story.category, locale)}</Badge>
                {duration && <Badge tone="white">⏱ {duration}</Badge>}
                {story.videos.some((v) => v.language === 'en') && <Badge tone="white">{t.common.english}</Badge>}
                {bangla && (
                  <Badge tone="yellow">
                    <span lang="bn">বাংলা</span>
                  </Badge>
                )}
              </div>
              {bangla && (
                <nav aria-label={t.story.languageSwitch} className="mt-5">
                  <ul className="inline-flex rounded-full border-[3px] border-plum bg-cream p-1 shadow-[0_3px_0_var(--purple)]" role="list">
                    {(['en', 'bn'] as const).map((l) => (
                      <li key={l}>
                        <Link
                          href={storyPath(story.slug, l)}
                          hrefLang={l}
                          lang={l}
                          aria-current={l === locale ? 'page' : undefined}
                          className={`block rounded-full px-4 py-1.5 font-ui font-semibold text-plum ${l === locale ? 'bg-story-yellow' : 'hover:bg-white'}`}
                        >
                          {l === 'en' ? 'English' : 'বাংলা'}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
            <div className="relative z-10 mx-auto -mb-9 grid h-[220px] w-[260px] place-items-end justify-items-center sm:-mb-12 sm:h-[280px] sm:w-[320px]" aria-hidden="true">
              <Rays className="absolute inset-x-0 top-0 h-full w-full" />
              <ToyObject name={story.object} size={190} entry="fall" idle="float" onFloor priority />
            </div>
          </div>
        </div>
        <FloorBand />
      </section>

      {/* ───── Watch ───── */}
      <Section id="watch" labelledBy="watch-title">
        <ChapterHeader badge={t.story.watchBadge} title={t.story.watchTitle} id="watch-title" color={story.color} object="subscribe-button" objectSize={90} />
        <div className="mt-8">
          <LiteYouTube id={video.youtubeId} title={video.title} playLabel={fill(t.common.playVideo, { title: video.title })} thumbnail={video.thumbnail} />
        </div>
        {shorts.length > 0 && (
          <div className="mt-10">
            <h3 className="font-ui text-xl font-semibold text-plum">{t.story.shortsTitle}</h3>
            <ul className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4" role="list">
              {shorts.map((s) => (
                <li key={s.youtubeId}>
                  <LiteYouTube id={s.youtubeId} title={s.title} playLabel={fill(t.common.playVideo, { title: s.title })} vertical thumbnail={`https://i.ytimg.com/vi/${s.youtubeId}/hqdefault.jpg`} />
                  <p className="mt-2 font-ui text-sm font-semibold text-plum">{s.title}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {/* ───── The story in one minute ───── */}
      <Section labelledBy="story-title">
        <ChapterHeader badge={t.story.storyBadge} title={t.story.storyTitle} id="story-title" color={story.color} object="open-book" objectSize={96} />
        <div className="mt-8 rounded-[28px] border-4 border-plum bg-cream p-6 shadow-[0_6px_0_var(--purple)] sm:p-10">
          <p className="prose-read max-w-3xl">{L(story.summary)}</p>
        </div>
      </Section>

      {/* ───── Key lessons ───── */}
      <Section id="lessons" labelledBy="lessons-title">
        <ChapterHeader
          badge={t.story.lessonsBadge}
          title={t.story.lessonsTitle}
          id="lessons-title"
          color={story.color}
          object="light-bulb"
          objectSize={96}
          step={{ current: 1, total: story.lessons.length, label: fill(t.story.lessonOf, { i: formatNumber(1, locale), n: formatNumber(story.lessons.length, locale) }) }}
        />
        <div className="mt-8">
          <LessonCards
            lessons={story.lessons.map((l) => ({ title: L(l.title), body: L(l.body) }))}
            color={story.color}
            ofLabel={(i, n) => fill(t.story.lessonOf, { i: formatNumber(i, locale), n: formatNumber(n, locale) })}
          />
        </div>
      </Section>

      {/* ───── Characters / key ideas ───── */}
      {people && (
        <Section labelledBy="people-title">
          <ChapterHeader badge={people.badge} title={people.title} id="people-title" color={story.color} object={story.characters?.length ? 'crown' : 'brain'} objectSize={90} />
          <div className="mt-8">
            <InfoCards items={people.items} color={story.color} />
          </div>
        </Section>
      )}

      {/* ───── Famous line (public domain only) or a lesson in our own words ───── */}
      <Section labelledBy="line-title">
        {showQuote && story.quote ? (
          <>
            <ChapterHeader badge={t.story.quoteBadge} title={t.story.quoteTitle} id="line-title" color={story.color} object="quote-card" objectSize={90} />
            <div className="mt-12">
              <QuoteCard
                text={L(story.quote.text)}
                cite={[story.quote.speaker ? L(story.quote.speaker) : null, story.quote.source].filter(Boolean).join(', ') || author}
              />
            </div>
          </>
        ) : (
          <>
            <ChapterHeader badge={t.story.ourWordsBadge} title={t.story.ourWordsTitle} id="line-title" color={story.color} object="light-bulb" objectSize={90} />
            <div className="relative mt-8 overflow-hidden rounded-[28px] border-4 border-plum p-6 shadow-[0_6px_0_var(--purple)] sm:p-10" style={{ background: `linear-gradient(160deg, ${story.color}, color-mix(in srgb, ${story.color} 55%, white))` }}>
              <span aria-hidden="true" className="backdrop__dots opacity-60" />
              <div className="relative">
                <CaptionHighlight text={L(story.lessons[story.lessons.length - 1]?.title)} size="md" />
              </div>
            </div>
          </>
        )}
      </Section>

      {/* ───── Study notes ───── */}
      <Section labelledBy="notes-title">
        <div className="rounded-[30px] border-4 border-plum bg-cream p-6 shadow-[0_6px_0_var(--purple)] sm:p-10">
          <ChapterHeader badge={t.story.notesBadge} title={t.story.notesTitle} id="notes-title" color={story.color} object="habit-calendar" objectSize={90}>
            <p className="prose-read mt-3">{fill(t.story.notesText, { title })}</p>
          </ChapterHeader>
          <div className="mt-6">
            <StudyNotesForm source={`story:${story.slug}`} locale={locale} labels={formLabels(t)} />
          </div>
        </div>
      </Section>

      {/* ───── Question for you ───── */}
      <Section labelledBy="question-title">
        <ChapterHeader badge={t.story.questionBadge} title={t.story.questionTitle} id="question-title" color={story.color} object="brain" objectSize={90} />
        <div className="relative mt-8 rounded-[28px] border-4 border-plum bg-white p-6 shadow-[0_6px_0_var(--purple)] sm:p-10">
          <HouseText as="p" size="md" fill="yellow">
            {L(story.question)}
          </HouseText>
          <a href={youtubeWatchUrl(video)} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'mt-6')}>
            💬 {t.story.answer}
          </a>
        </div>
      </Section>

      {/* ───── Next story + subscribe ───── */}
      <Section labelledBy="next-title">
        <ChapterHeader badge={t.story.nextBadge} title={t.story.nextTitle} id="next-title" color={next?.color ?? story.color} object="dominoes" objectSize={90} />
        <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,420px)_1fr]">
          {next ? <StoryCard story={toCardData(next, locale)} labels={cardLabels(t)} locale={locale} /> : null}
          <div className="flex flex-col items-start gap-4">
            <p className="prose-read">{t.about.ctaText}</p>
            <SubscribePill size="lg" label={t.common.subscribe} ariaLabel={subscribeAria} />
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
