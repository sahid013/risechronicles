import type { Metadata } from 'next';
import { ChapterHeader } from '@/components/brand/ChapterHeader';
import { SiteShell } from '@/components/layout/SiteShell';
import { EmptyState } from '@/components/story/EmptyState';
import { LibraryBrowser } from '@/components/story/LibraryBrowser';
import { JsonLd } from '@/components/ui/JsonLd';
import { siteConfig } from '@/config/site';
import { getStoryRepository } from '@/lib/data';
import { getDictionary, loc } from '@/lib/i18n';
import { cardLabels, libraryLabels } from '@/lib/labels';
import { absoluteUrl, breadcrumbLd } from '@/lib/seo';
import { toCardData, toShortCards } from '@/lib/stories';

const t = getDictionary('en');

export const metadata: Metadata = {
  title: t.meta.libraryTitle,
  description: t.meta.libraryDescription,
  alternates: { canonical: '/stories' },
  openGraph: { title: t.meta.libraryTitle, description: t.meta.libraryDescription, url: '/stories' },
};

export default async function LibraryPage() {
  const locale = 'en' as const;
  const repo = await getStoryRepository();
  const [stories, categories] = await Promise.all([repo.listStories(), repo.listCategories()]);

  return (
    <SiteShell locale={locale} current="/stories">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: t.story.breadcrumbHome, path: '/' },
            { name: t.story.breadcrumbStories, path: '/stories' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: t.library.title,
            itemListElement: stories.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(`/stories/${s.slug}`), name: loc(s.title, 'en') })),
          },
        ]}
      />
      <section aria-labelledby="library-title" className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <ChapterHeader as="h1" badge={t.library.badge} title={t.library.title} id="library-title" object="book-cover" color="#7CB8FF" priority>
          <p className="prose-read mt-3 max-w-2xl">{t.library.intro}</p>
        </ChapterHeader>
        <div className="mt-10">
          {stories.length ? (
            <LibraryBrowser
              stories={stories.map((s) => toCardData(s, locale))}
              shorts={toShortCards(stories, locale)}
              categories={categories.map((c) => ({ id: c.id, label: loc(c.label, locale) }))}
              labels={libraryLabels(t)}
              cardLabels={cardLabels(t)}
              pageSize={siteConfig.library.pageSize}
              locale={locale}
            />
          ) : (
            <EmptyState title={t.empty.title} text={t.empty.text} subscribe={t.common.subscribe} subscribeAria={`${t.common.subscribeLabel} ${t.common.opensInNewTab}`} />
          )}
        </div>
      </section>
    </SiteShell>
  );
}
