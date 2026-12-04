import { siteConfig } from '@/config/site';
import { StorySchema, formatIssues } from '@/lib/schema/story';
import { getSupabase } from './supabase-client';
import { matchesFilter, sortNewestFirst, type Category, type Story, type StoryFilter, type StoryRepository } from './types';

/**
 * Phase 2: the same interface, backed by the tables in supabase/schema.sql.
 *
 * TODO (when switching on Supabase):
 *  1. Run supabase/schema.sql in the Supabase SQL editor.
 *  2. Import existing JSON stories (each content file maps 1:1 to the tables).
 *  3. Set DATA_SOURCE=supabase + the two NEXT_PUBLIC_SUPABASE_* keys.
 *  4. Optional: add `export const revalidate = 3600` to pages for ISR.
 *
 * Every row is mapped back to the JSON shape and parsed with StorySchema,
 * so pages receive exactly the same, validated Story objects as today.
 */
const STORY_SELECT = `
  slug, title, author, category_id, color, object, published_at, public_domain,
  hook, summary, question, quote, featured, seo,
  story_lessons ( position, title, body ),
  story_characters ( position, kind, name, description ),
  story_videos ( position, youtube_id, title, format, language, duration_sec, thumbnail, published_at )
`;

type Row = Record<string, unknown> & {
  story_lessons?: Record<string, unknown>[];
  story_characters?: Record<string, unknown>[];
  story_videos?: Record<string, unknown>[];
};

const byPosition = (a: Record<string, unknown>, b: Record<string, unknown>) => Number(a.position) - Number(b.position);

function rowToStory(row: Row): Story {
  const people = [...(row.story_characters ?? [])].sort(byPosition);
  const candidate = {
    slug: row.slug,
    title: row.title,
    author: row.author,
    category: row.category_id,
    color: row.color,
    object: row.object,
    publishedAt: row.published_at,
    publicDomain: row.public_domain,
    hook: row.hook,
    summary: row.summary,
    question: row.question,
    quote: row.quote ?? undefined,
    featured: row.featured ?? undefined,
    seo: row.seo ?? undefined,
    lessons: [...(row.story_lessons ?? [])].sort(byPosition).map((l) => ({ title: l.title, body: l.body })),
    characters: people.filter((p) => p.kind === 'character').map((p) => ({ name: p.name, description: p.description })),
    keyIdeas: people.filter((p) => p.kind === 'key_idea').map((p) => ({ title: p.name, body: p.description })),
    videos: [...(row.story_videos ?? [])].sort(byPosition).map((v) => ({
      youtubeId: v.youtube_id,
      title: v.title,
      format: v.format,
      language: v.language,
      durationSec: v.duration_sec ?? undefined,
      thumbnail: v.thumbnail,
      publishedAt: v.published_at ?? undefined,
    })),
  };
  if (!candidate.characters.length) delete (candidate as Partial<typeof candidate>).characters;
  if (!candidate.keyIdeas.length) delete (candidate as Partial<typeof candidate>).keyIdeas;
  const parsed = StorySchema.safeParse(candidate);
  if (!parsed.success) throw new Error(`Story "${String(row.slug)}" in Supabase is invalid:\n${formatIssues(parsed.error).join('\n')}`);
  return parsed.data;
}

export class SupabaseStoryRepository implements StoryRepository {
  async listStories(filter?: StoryFilter): Promise<Story[]> {
    // TODO: push category/language/format filters into the SQL query once there are thousands of rows.
    const { data, error } = await getSupabase().from('stories').select(STORY_SELECT).eq('is_published', true);
    if (error) throw new Error(`Supabase listStories failed: ${error.message}`);
    return sortNewestFirst((data as Row[]).map(rowToStory)).filter((s) => matchesFilter(s, filter));
  }

  async getStory(slug: string): Promise<Story | null> {
    const { data, error } = await getSupabase()
      .from('stories')
      .select(STORY_SELECT)
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (error) throw new Error(`Supabase getStory failed: ${error.message}`);
    return data ? rowToStory(data as Row) : null;
  }

  async listCategories(): Promise<Category[]> {
    // TODO: read from the `categories` table. Config stays the fallback for labels.
    const stories = await this.listStories();
    return siteConfig.categories.map((c) => ({ ...c, count: stories.filter((s) => s.category === c.id).length }));
  }
}
