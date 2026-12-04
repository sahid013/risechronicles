import type { Locale } from '@/config/site';
import { siteConfig } from '@/config/site';
import { fill, formatNumber, getDictionary, loc } from '@/lib/i18n';
import type { Story, Video } from '@/lib/schema/story';

/** Pure helpers over Story objects. No data access here. */

export function hasBangla(story: Story): boolean {
  return story.videos.some((v) => v.language === 'bn');
}

/** The main video for the page: long video in the language first, then any long video, then any video. */
export function primaryVideo(story: Story, locale: Locale = 'en'): Video {
  const v =
    story.videos.find((x) => x.format === 'long' && x.language === locale) ??
    story.videos.find((x) => x.format === 'long') ??
    story.videos.find((x) => x.language === locale) ??
    story.videos[0];
  // videos has min(1) in the schema, so this is always set.
  return v as Video;
}

export function shortsOf(story: Story, locale?: Locale): Video[] {
  return story.videos.filter((v) => v.format === 'short' && (!locale || v.language === locale));
}

export function hasLong(story: Story): boolean {
  return story.videos.some((v) => v.format === 'long');
}

/** "12 min" / "45 sec", from the primary video. */
export function durationLabel(sec: number | undefined, locale: Locale): string | null {
  if (!sec) return null;
  const d = getDictionary(locale).common;
  if (sec < 90) return fill(d.seconds, { n: formatNumber(sec, locale) });
  return fill(d.minutes, { n: formatNumber(Math.round(sec / 60), locale) });
}

/** ISO 8601 duration for JSON-LD, e.g. PT12M30S. */
export function isoDuration(sec: number | undefined): string | undefined {
  if (!sec) return undefined;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || (!h && !m) ? `${s}S` : ''}`;
}

/** The story marked featured, or the newest story with a long video, or the newest story. */
export function pickFeatured(stories: Story[]): Story | null {
  return stories.find((s) => s.featured) ?? stories.find(hasLong) ?? stories[0] ?? null;
}

/** Next story in the list (wraps around). Stories are newest first, so "next" is the one just older. */
export function nextStory(stories: Story[], slug: string): Story | null {
  if (stories.length < 2) return null;
  const i = stories.findIndex((s) => s.slug === slug);
  return stories[(i + 1) % stories.length] ?? null;
}

export function categoryLabel(id: string, locale: Locale): string {
  const c = siteConfig.categories.find((x) => x.id === id);
  return c ? loc(c.label, locale) : id;
}

export function storyPath(slug: string, locale: Locale = 'en'): string {
  return locale === 'bn' ? `/stories/${slug}/bn` : `/stories/${slug}`;
}

export function youtubeWatchUrl(v: Video): string {
  return v.format === 'short' ? `https://www.youtube.com/shorts/${v.youtubeId}` : `https://www.youtube.com/watch?v=${v.youtubeId}`;
}

/** Best thumbnail. hqdefault always exists; content files may store a better one. */
export function thumbnailOf(v: Video): string {
  return v.thumbnail || `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`;
}

/** Unique toy objects across all stories, for the footer line-up. */
export function lineupObjects(stories: Story[]): string[] {
  const objects = [...new Set(stories.map((s) => s.object))];
  return objects.length >= 3 ? objects.slice(0, 10) : [...new Set([...objects, ...siteConfig.defaultLineup])].slice(0, 8);
}

/** Small, serialisable card data for client components (keeps the JS payload tiny). */
export interface StoryCardData {
  slug: string;
  title: string;
  author: string;
  hook: string;
  category: string;
  categoryLabel: string;
  color: string;
  object: string;
  publishedAt: string;
  duration: string | null;
  languages: ('en' | 'bn')[];
  hasLong: boolean;
  hasShort: boolean;
  watchUrl: string;
}

export function toCardData(story: Story, locale: Locale): StoryCardData {
  const v = primaryVideo(story, locale);
  return {
    slug: story.slug,
    title: loc(story.title, locale),
    author: loc(story.author, locale),
    hook: loc(story.hook, locale),
    category: story.category,
    categoryLabel: categoryLabel(story.category, locale),
    color: story.color,
    object: story.object,
    publishedAt: story.publishedAt,
    duration: durationLabel(v.durationSec, locale),
    languages: [...new Set(story.videos.map((x) => x.language))],
    hasLong: hasLong(story),
    hasShort: story.videos.some((x) => x.format === 'short'),
    watchUrl: youtubeWatchUrl(v),
  };
}

export interface ShortCardData {
  youtubeId: string;
  title: string;
  thumbnail: string;
  language: 'en' | 'bn';
  storySlug: string;
  storyTitle: string;
  color: string;
  publishedAt: string;
}

export function toShortCards(stories: Story[], locale: Locale): ShortCardData[] {
  return stories.flatMap((s) =>
    shortsOf(s).map((v) => ({
      youtubeId: v.youtubeId,
      title: v.title,
      thumbnail: `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`, // 4:3 frame; the vertical video sits in the middle
      language: v.language,
      storySlug: s.slug,
      storyTitle: loc(s.title, locale),
      color: s.color,
      publishedAt: v.publishedAt ?? s.publishedAt,
    })),
  );
}
