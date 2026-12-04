import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { loc, type Locale } from '@/lib/i18n';
import type { Story, Video } from '@/lib/schema/story';
import { categoryLabel, isoDuration, primaryVideo, storyPath, youtubeWatchUrl } from '@/lib/stories';

export const absoluteUrl = (path = '/') => `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`;

/** "<Book> Summary | <Author>'s <Book> Explained Simply (Animated) — Rise Chronicles" */
export function storyTitle(story: Story, locale: Locale = 'en'): string {
  if (story.seo?.title && locale === 'en') return story.seo.title;
  const t = loc(story.title, locale);
  const a = loc(story.author, locale);
  if (locale === 'bn') return `${t} সারাংশ | ${a}-এর ${t} সহজ ভাষায় (অ্যানিমেটেড) — রাইজ ক্রনিকলস`;
  return `${t} Summary | ${a}'s ${t} Explained Simply (Animated) — ${siteConfig.name}`;
}

export function storyDescription(story: Story, locale: Locale = 'en'): string {
  if (story.seo?.description && locale === 'en') return story.seo.description;
  const t = loc(story.title, locale);
  const a = loc(story.author, locale);
  if (locale === 'bn') return `${a}-এর ${t}, সহজ ভাষায় অ্যানিমেটেড সারাংশ। ছাত্রছাত্রীদের জন্য: গল্প, চরিত্র আর মূল শিক্ষা।`;
  const base = `${t} by ${a}, explained in simple English. An animated summary for students with the story, the characters and the key lessons.`;
  return base.length <= 160 ? base : `${t} by ${a}, explained in simple English. Animated summary and key lessons for students.`;
}

export function storyMetadata(story: Story, locale: Locale): Metadata {
  const title = storyTitle(story, locale);
  const description = storyDescription(story, locale);
  const path = storyPath(story.slug, locale);
  const hasBn = story.videos.some((v) => v.language === 'bn');
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: hasBn ? { en: storyPath(story.slug, 'en'), bn: storyPath(story.slug, 'bn'), 'x-default': storyPath(story.slug, 'en') } : undefined,
    },
    openGraph: {
      type: 'article',
      title,
      description,
      url: path,
      siteName: siteConfig.name,
      locale: locale === 'bn' ? 'bn_BD' : 'en_US',
      publishedTime: story.publishedAt,
      authors: [loc(story.author, 'en')],
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl('/logo.png'),
    slogan: siteConfig.tagline.en,
    description: siteConfig.positioning.en,
    sameAs: Object.values(siteConfig.social).filter(Boolean),
  };
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: siteConfig.name,
    url: siteConfig.url,
    publisher: { '@id': absoluteUrl('/#organization') },
    inLanguage: ['en', 'bn'],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function videoLd(video: Video, story: Story, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: loc(story.hook, locale),
    thumbnailUrl: [video.thumbnail, `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`],
    uploadDate: video.publishedAt ?? story.publishedAt,
    duration: isoDuration(video.durationSec),
    embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
    contentUrl: youtubeWatchUrl(video),
    inLanguage: video.language,
    publisher: { '@id': absoluteUrl('/#organization') },
  };
}

export function bookLd(story: Story, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: loc(story.title, 'en'),
    author: { '@type': 'Person', name: loc(story.author, 'en') },
    genre: categoryLabel(story.category, 'en'),
    url: absoluteUrl(storyPath(story.slug, locale)),
    review: undefined,
    subjectOf: { '@type': 'VideoObject', name: primaryVideo(story, locale).title, embedUrl: `https://www.youtube.com/embed/${primaryVideo(story, locale).youtubeId}` },
  };
}
