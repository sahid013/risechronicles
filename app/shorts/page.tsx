import type { Metadata } from 'next';
import { ChapterHeader } from '@/components/brand/ChapterHeader';
import { SiteShell } from '@/components/layout/SiteShell';
import { EmptyState } from '@/components/story/EmptyState';
import { ShortCard } from '@/components/story/ShortCard';
import { ButtonLink } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { getStoryRepository } from '@/lib/data';
import { fill, getDictionary } from '@/lib/i18n';
import { toShortCards } from '@/lib/stories';

const t = getDictionary('en');

export const metadata: Metadata = {
  title: t.meta.shortsTitle,
  description: t.meta.shortsDescription,
  alternates: { canonical: '/shorts' },
  openGraph: { title: t.meta.shortsTitle, description: t.meta.shortsDescription, url: '/shorts' },
};

export default async function ShortsPage() {
  const stories = await (await getStoryRepository()).listStories({ format: 'short' });
  const shorts = toShortCards(stories, 'en').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const play = t.common.playVideo.replace(': {title}', '');

  return (
    <SiteShell locale="en" current="/shorts">
      <section aria-labelledby="shorts-title" className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <ChapterHeader as="h1" badge={t.shorts.badge} title={t.shorts.title} id="shorts-title" object="alarm-clock" color="#FF8FBF" priority>
          <p className="prose-read mt-3 max-w-2xl">{t.shorts.intro}</p>
        </ChapterHeader>
        <div className="mt-10">
          {shorts.length ? (
            <>
              <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4" role="list">
                {shorts.map((s) => (
                  <li key={s.youtubeId}>
                    <ShortCard short={s} playLabel={play} fullStoryLabel={fill(t.shorts.fullStory, { title: s.storyTitle })} />
                  </li>
                ))}
              </ul>
              <div className="mt-10 text-center">
                <ButtonLink href={siteConfig.youtube.shortsUrl} variant="cream" external>
                  {t.common.watchOnYouTube} ↗
                </ButtonLink>
              </div>
            </>
          ) : (
            <EmptyState title={t.empty.noShorts} text={t.empty.noShortsText} subscribe={t.common.subscribe} subscribeAria={`${t.common.subscribeLabel} ${t.common.opensInNewTab}`} />
          )}
        </div>
      </section>
    </SiteShell>
  );
}
