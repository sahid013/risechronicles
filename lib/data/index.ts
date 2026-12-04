import type { StoryRepository } from './types';

export type { Category, Story, StoryFilter, StoryRepository } from './types';

/**
 * THE one place that decides where content comes from.
 * DATA_SOURCE=file (default) → JSON files. DATA_SOURCE=supabase → Supabase.
 */
let repository: StoryRepository | null = null;

export async function getStoryRepository(): Promise<StoryRepository> {
  if (repository) return repository;
  const source = (process.env.DATA_SOURCE ?? 'file').toLowerCase();
  if (source === 'supabase') {
    const { SupabaseStoryRepository } = await import('./supabase-repository');
    repository = new SupabaseStoryRepository();
  } else if (source === 'file') {
    const { FileStoryRepository } = await import('./file-repository');
    repository = new FileStoryRepository();
  } else {
    throw new Error(`Unknown DATA_SOURCE "${source}". Use "file" or "supabase".`);
  }
  return repository;
}
