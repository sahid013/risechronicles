import type { Localized } from '@/config/site';
import type { Story, VideoFormat, VideoLanguage } from '@/lib/schema/story';

export type { Story };

export interface StoryFilter {
  category?: string;
  /** Stories that have at least one video in this language. */
  language?: VideoLanguage;
  /** Stories that have at least one video in this format. */
  format?: VideoFormat;
}

export interface Category {
  id: string;
  label: Localized;
  description: Localized;
  object: string;
  /** How many published stories are on this shelf. */
  count: number;
}

/**
 * Pages and components talk ONLY to this interface. They never read files
 * or call Supabase themselves. Swap the implementation in lib/data/index.ts.
 */
export interface StoryRepository {
  /** Newest first. */
  listStories(filter?: StoryFilter): Promise<Story[]>;
  getStory(slug: string): Promise<Story | null>;
  listCategories(): Promise<Category[]>;
}

/** Shared filter logic so every adapter behaves the same. */
export function matchesFilter(story: Story, filter: StoryFilter = {}): boolean {
  if (filter.category && story.category !== filter.category) return false;
  if (filter.language && !story.videos.some((v) => v.language === filter.language)) return false;
  if (filter.format && !story.videos.some((v) => v.format === filter.format)) return false;
  return true;
}

export function sortNewestFirst(stories: Story[]): Story[] {
  return [...stories].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}
