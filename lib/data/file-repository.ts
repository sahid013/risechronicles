import { siteConfig } from '@/config/site';
import { loadStoriesFromDisk } from './load-stories';
import { matchesFilter, sortNewestFirst, type Category, type Story, type StoryFilter, type StoryRepository } from './types';

/** Phase 1: stories are JSON files in /content/stories, read once per build. */
export class FileStoryRepository implements StoryRepository {
  private cache: Promise<Story[]> | null = null;

  private all(): Promise<Story[]> {
    // Re-read on every request in dev so edits show up instantly.
    if (process.env.NODE_ENV === 'development' || !this.cache) {
      this.cache = loadStoriesFromDisk().then(({ stories, drafts }) => {
        if (drafts.length && process.env.NODE_ENV !== 'test') {
          console.warn(`[stories] Skipping ${drafts.length} draft(s): ${drafts.join(', ')}`);
        }
        return sortNewestFirst(stories);
      });
    }
    return this.cache;
  }

  async listStories(filter?: StoryFilter): Promise<Story[]> {
    return (await this.all()).filter((s) => matchesFilter(s, filter));
  }

  async getStory(slug: string): Promise<Story | null> {
    return (await this.all()).find((s) => s.slug === slug) ?? null;
  }

  async listCategories(): Promise<Category[]> {
    const stories = await this.all();
    return siteConfig.categories.map((c) => ({
      id: c.id,
      label: c.label,
      description: c.description,
      object: c.object,
      count: stories.filter((s) => s.category === c.id).length,
    }));
  }
}
