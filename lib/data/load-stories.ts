import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { StorySchema, formatIssues, type Story } from '@/lib/schema/story';

/**
 * Reads and validates every story file. Used by FileStoryRepository and by
 * `npm run validate`. Plain Node: no Next.js imports, so scripts can use it.
 *
 * Rules:
 * - one file per story: content/stories/<slug>.json
 * - files starting with "_" (like _example.json) are never published
 * - a file with "draft": true is skipped (npm run add-story creates drafts)
 */
export const STORIES_DIR = path.join(process.cwd(), 'content', 'stories');
export const OBJECTS_DIR = path.join(process.cwd(), 'public', 'objects');

export class ContentValidationError extends Error {
  constructor(public readonly problems: string[]) {
    super(
      `\n\n✋ Some story files are not valid yet. Fix these and build again:\n\n${problems.map((p) => `  • ${p}`).join('\n')}\n`,
    );
    this.name = 'ContentValidationError';
  }
}

export interface LoadResult {
  stories: Story[];
  drafts: string[];
}

/** Keys starting with "_" (like "_comment") are notes for humans and are ignored. */
function stripNotes(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  return Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith('_')));
}

export function validateStoryFile(file: string, raw: unknown): { story?: Story; problems: string[] } {
  const parsed = StorySchema.safeParse(stripNotes(raw));
  if (!parsed.success) return { problems: formatIssues(parsed.error).map((m) => `${file} → ${m}`) };
  const story = parsed.data;
  const problems: string[] = [];
  const expected = path.basename(file, '.json');
  if (!expected.startsWith('_') && story.slug !== expected) {
    problems.push(`${file} → slug: is "${story.slug}" but the file is named "${expected}.json". They must match.`);
  }
  if (!existsSync(path.join(OBJECTS_DIR, `${story.object}.svg`))) {
    problems.push(`${file} → object: "${story.object}" not found. Add public/objects/${story.object}.svg or pick an existing object.`);
  }
  return { story, problems };
}

export async function loadStoriesFromDisk(options: { includeExample?: boolean } = {}): Promise<LoadResult> {
  const names = existsSync(STORIES_DIR) ? await readdir(STORIES_DIR) : [];
  const files = names
    .filter((n) => n.endsWith('.json') && !n.startsWith('.'))
    .filter((n) => options.includeExample || !n.startsWith('_'))
    .sort();

  const stories: Story[] = [];
  const drafts: string[] = [];
  const problems: string[] = [];
  const seen = new Map<string, string>();

  for (const name of files) {
    const file = `content/stories/${name}`;
    let raw: unknown;
    try {
      raw = JSON.parse(await readFile(path.join(STORIES_DIR, name), 'utf8'));
    } catch (err) {
      problems.push(`${file} → not valid JSON (${(err as Error).message})`);
      continue;
    }
    if (raw && typeof raw === 'object' && (raw as { draft?: unknown }).draft === true) {
      drafts.push(file);
      continue;
    }
    const result = validateStoryFile(file, raw);
    problems.push(...result.problems);
    if (result.story && !name.startsWith('_')) {
      const clash = seen.get(result.story.slug);
      if (clash) problems.push(`${file} → slug: "${result.story.slug}" is already used by ${clash}`);
      seen.set(result.story.slug, file);
      stories.push(result.story);
    }
  }

  // The same YouTube video must not appear in two stories.
  const videoOwners = new Map<string, string>();
  for (const s of stories) {
    for (const v of s.videos) {
      const owner = videoOwners.get(v.youtubeId);
      if (owner && owner !== s.slug) problems.push(`content/stories/${s.slug}.json → video ${v.youtubeId} is already in "${owner}"`);
      videoOwners.set(v.youtubeId, s.slug);
    }
  }

  if (problems.length) throw new ContentValidationError(problems);
  return { stories, drafts };
}
