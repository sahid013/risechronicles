import type { MetadataRoute } from 'next';
import { getStoryRepository } from '@/lib/data';
import { absoluteUrl } from '@/lib/seo';
import { hasBangla, storyPath } from '@/lib/stories';

/** Built from the repository, so every new story file is included automatically. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stories = await (await getStoryRepository()).listStories();
  const newest = stories[0]?.publishedAt;
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: newest, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/stories'), lastModified: newest, changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/shorts'), lastModified: newest, changeFrequency: 'weekly', priority: 0.6 },
    { url: absoluteUrl('/about'), changeFrequency: 'yearly', priority: 0.4 },
  ];
  for (const s of stories) {
    const languages = hasBangla(s) ? { en: absoluteUrl(storyPath(s.slug, 'en')), bn: absoluteUrl(storyPath(s.slug, 'bn')) } : undefined;
    pages.push({ url: absoluteUrl(storyPath(s.slug, 'en')), lastModified: s.publishedAt, changeFrequency: 'monthly', priority: 0.8, alternates: languages ? { languages } : undefined });
    if (languages) pages.push({ url: languages.bn, lastModified: s.publishedAt, changeFrequency: 'monthly', priority: 0.7, alternates: { languages } });
  }
  return pages;
}
