/**
 * npm run add-story -- <youtube-url> [--slug my-book] [--story existing-slug] [--bn] [--short]
 *
 * 1. Reads the video id, title and thumbnail from YouTube oEmbed (no API key).
 * 2. New story: creates content/stories/<slug>.json as a DRAFT with empty text fields,
 *    the next unused story colour and a placeholder object.
 *    --story <slug>: adds the video (a Short or a Bangla version) to that existing story instead.
 * Fill in the text, set "draft" to false (or delete it) and run `npm run validate`.
 */
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { siteConfig } from '../config/site';

const STORIES = path.join(process.cwd(), 'content', 'stories');

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

function videoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1, 12) || null;
    if (u.searchParams.get('v')) return u.searchParams.get('v');
    const m = u.pathname.match(/\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/);
    return m?.[1] ?? null;
  } catch {
    return /^[A-Za-z0-9_-]{11}$/.test(url) ? url : null;
  }
}

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\b(summary|explained|animated|full|book|story|in hindi|in bangla)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');

async function bestThumbnail(id: string, fallback: string): Promise<string> {
  const max = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  try {
    const res = await fetch(max, { method: 'HEAD' });
    if (res.ok) return max;
  } catch {
    /* offline: use fallback */
  }
  return fallback;
}

async function main() {
  const url = process.argv.slice(2).find((a) => !a.startsWith('--') && !['slug', 'story'].some((n) => process.argv[process.argv.indexOf(a) - 1] === `--${n}`));
  if (!url) {
    console.error('Usage: npm run add-story -- <youtube-url> [--slug my-book] [--story existing-slug] [--bn] [--short]');
    process.exit(1);
  }
  const id = videoId(url);
  if (!id) {
    console.error(`Could not find a YouTube video id in "${url}".`);
    process.exit(1);
  }

  const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`);
  if (!res.ok) {
    console.error(`YouTube oEmbed answered ${res.status}. Is the video public (or unlisted)?`);
    process.exit(1);
  }
  const meta = (await res.json()) as { title: string; thumbnail_url?: string };
  const isShort = flag('short') || /\/shorts\//.test(url);
  const isBangla = flag('bn') || /[ঀ-৿]/.test(meta.title);
  const today = new Date().toISOString().slice(0, 10);
  const video = {
    youtubeId: id,
    title: meta.title,
    format: isShort ? 'short' : 'long',
    language: isBangla ? 'bn' : 'en',
    thumbnail: await bestThumbnail(id, meta.thumbnail_url ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`),
    publishedAt: today,
  };

  // Attach to an existing story (a Short or a Bangla version).
  const target = arg('story');
  if (target) {
    const file = path.join(STORIES, `${target}.json`);
    if (!existsSync(file)) {
      console.error(`No story file content/stories/${target}.json`);
      process.exit(1);
    }
    const story = JSON.parse(await readFile(file, 'utf8'));
    if (story.videos.some((v: { youtubeId: string }) => v.youtubeId === id)) {
      console.log(`This video is already in ${target}.json`);
      return;
    }
    story.videos.push(video);
    await writeFile(file, `${JSON.stringify(story, null, 2)}\n`);
    console.log(`➕ Added ${video.format} (${video.language}) video "${meta.title}" to content/stories/${target}.json`);
    if (isBangla) console.log('   Bangla video: every text field in this story now needs a "bn" value too.');
    return;
  }

  const slug = arg('slug') ?? slugify(meta.title);
  const file = path.join(STORIES, `${slug}.json`);
  if (existsSync(file)) {
    console.error(`content/stories/${slug}.json already exists. Use --slug to pick another name, or --story ${slug} to add this video to it.`);
    process.exit(1);
  }

  // Next unused story colour, in the order from config/site.ts.
  const used = new Set<string>();
  for (const name of await readdir(STORIES)) {
    if (!name.endsWith('.json') || name.startsWith('_')) continue;
    try {
      const c = JSON.parse(await readFile(path.join(STORIES, name), 'utf8')).color;
      if (typeof c === 'string') used.add(c.toUpperCase());
    } catch {
      /* ignore broken files here; validate will report them */
    }
  }
  const palette = siteConfig.storyColors.map((c) => c.hex.toUpperCase());
  const color = palette.find((c) => !used.has(c)) ?? palette[used.size % palette.length]!;

  const empty = { en: '' };
  const draft = {
    draft: true,
    slug,
    title: { en: meta.title.replace(/\s*[|\-–—]\s*.*$/, '').replace(/\b(summary|explained)\b.*$/i, '').trim() || meta.title },
    author: empty,
    category: siteConfig.categories[0]!.id,
    color,
    object: 'book-cover',
    publishedAt: today,
    publicDomain: false,
    hook: empty,
    summary: empty,
    lessons: [
      { title: empty, body: empty },
      { title: empty, body: empty },
      { title: empty, body: empty },
    ],
    characters: [{ name: empty, description: empty }],
    question: empty,
    videos: [video],
  };
  await writeFile(file, `${JSON.stringify(draft, null, 2)}\n`);
  console.log(`📝 Created content/stories/${slug}.json (draft)`);
  console.log(`   Video:  ${meta.title} [${video.format}, ${video.language}]`);
  console.log(`   Colour: ${color}   Object: book-cover (change it if another fits better)`);
  console.log('   Next: fill in author, hook, summary (120–150 words), 3–5 lessons, characters or keyIdeas, question.');
  console.log('         Then delete "draft": true and run: npm run validate');
}

void main();
