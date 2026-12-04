import { z } from 'zod';
import { categoryIds } from '@/config/site';

/**
 * ONE schema for every story. Every file in /content/stories is parsed with
 * StorySchema at build time. TypeScript types below are inferred from it, so
 * the schema and the types can never drift apart.
 */

const text = z.string().trim().min(1, 'cannot be empty');

/** Any text a visitor reads: English required, Bangla optional. */
export const LocalizedTextSchema = z.object({ en: text, bn: text.optional() }).strict();

export const HexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'must be a 6-digit hex colour like "#5CCFB8"');

export const VideoSchema = z
  .object({
    youtubeId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{11}$/, 'must be the 11-character YouTube video id (the part after v= or /shorts/)'),
    title: text,
    format: z.enum(['long', 'short']),
    language: z.enum(['en', 'bn']),
    durationSec: z.number().int().positive().optional(),
    thumbnail: z.url('must be a full image URL'),
    publishedAt: z.iso.date('must be a date like "2026-01-31"').optional(),
  })
  .strict();

export const LessonSchema = z
  .object({
    /** One sentence. Shown big, in the caption-highlight style. */
    title: LocalizedTextSchema,
    /** Two or three short sentences that explain it. */
    body: LocalizedTextSchema,
  })
  .strict();

export const CharacterSchema = z
  .object({ name: LocalizedTextSchema, description: LocalizedTextSchema })
  .strict();

export const KeyIdeaSchema = z
  .object({ title: LocalizedTextSchema, body: LocalizedTextSchema })
  .strict();

export const QuoteSchema = z
  .object({
    text: LocalizedTextSchema,
    speaker: LocalizedTextSchema.optional(),
    /** e.g. "Act 5, Scene 5" */
    source: z.string().optional(),
  })
  .strict();

export const SeoSchema = z
  .object({ title: z.string().min(10).max(110).optional(), description: z.string().min(50).max(170).optional() })
  .strict();

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Walks the object and returns the paths of every {en, bn?} text that has no Bangla. */
function findMissingBangla(value: unknown, path: (string | number)[] = []): (string | number)[][] {
  if (Array.isArray(value)) return value.flatMap((v, i) => findMissingBangla(v, [...path, i]));
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.en === 'string' && Object.keys(obj).every((k) => k === 'en' || k === 'bn')) {
      return obj.bn ? [] : [[...path, 'bn']];
    }
    return Object.entries(obj).flatMap(([k, v]) => (k === 'videos' || k === 'seo' ? [] : findMissingBangla(v, [...path, k])));
  }
  return [];
}

export const StorySchema = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase words joined by dashes, e.g. "the-gift-of-the-magi"'),
    title: LocalizedTextSchema,
    author: LocalizedTextSchema,
    category: z.string().refine((id) => (categoryIds as readonly string[]).includes(id), {
      message: `must be one of: ${categoryIds.join(', ')} (add new ones in config/site.ts)`,
    }),
    color: HexColorSchema,
    /** Name of a toy object in /public/objects (without .svg). */
    object: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be an object file name like "open-book"'),
    publishedAt: z.iso.date('must be a date like "2026-01-31"'),
    /** true for public-domain works (Shakespeare, Kafka, O. Henry). Only these may have a quote. */
    publicDomain: z.boolean().default(false),
    hook: LocalizedTextSchema,
    summary: LocalizedTextSchema,
    lessons: z.array(LessonSchema).min(3, 'add at least 3 lessons').max(5, 'use at most 5 lessons'),
    characters: z.array(CharacterSchema).max(12).optional(),
    keyIdeas: z.array(KeyIdeaSchema).max(8).optional(),
    quote: QuoteSchema.optional(),
    question: LocalizedTextSchema,
    videos: z.array(VideoSchema).min(1, 'add at least one video'),
    featured: z.boolean().optional(),
    seo: SeoSchema.optional(),
    /** npm run add-story creates files with "draft": true; those are skipped. */
    draft: z.literal(false).optional(),
  })
  .strict()
  .superRefine((story, ctx) => {
    const words = countWords(story.summary.en);
    if (words < 120 || words > 150) {
      ctx.addIssue({ code: 'custom', path: ['summary', 'en'], message: `should be 120–150 words (it has ${words})` });
    }
    if (story.quote && !story.publicDomain) {
      ctx.addIssue({
        code: 'custom',
        path: ['quote'],
        message: 'quotes are only allowed for public-domain works. Set "publicDomain": true, or remove the quote',
      });
    }
    if (!story.characters?.length && !story.keyIdeas?.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['characters'],
        message: 'add "characters" (novels and plays) or "keyIdeas" (non-fiction)',
      });
    }
    const ids = new Set<string>();
    story.videos.forEach((v, i) => {
      if (ids.has(v.youtubeId)) ctx.addIssue({ code: 'custom', path: ['videos', i, 'youtubeId'], message: 'this video is listed twice' });
      ids.add(v.youtubeId);
    });
    // A Bangla version means the whole page must be readable in Bangla.
    if (story.videos.some((v) => v.language === 'bn')) {
      for (const p of findMissingBangla(story)) {
        ctx.addIssue({ code: 'custom', path: p, message: 'needs Bangla text, because this story has a Bangla video' });
      }
    }
  });

export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
export type Video = z.infer<typeof VideoSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type KeyIdea = z.infer<typeof KeyIdeaSchema>;
export type Quote = z.infer<typeof QuoteSchema>;
export type Story = z.infer<typeof StorySchema>;
/** What a content file looks like before defaults are applied. */
export type StoryInput = z.input<typeof StorySchema>;
export type VideoFormat = Video['format'];
export type VideoLanguage = Video['language'];

/** Turns Zod issues into "lessons[2].body.en: cannot be empty" lines. */
export function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.reduce<string>(
      (acc, part) => (typeof part === 'number' ? `${acc}[${part}]` : acc ? `${acc}.${String(part)}` : String(part)),
      '',
    );
    return `${path || '(file)'}: ${issue.message}`;
  });
}
