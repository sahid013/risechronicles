# Rise Chronicles: website

> Famous stories, explained simply, with the lesson that matters.

The website for the **Rise Chronicles** YouTube channel. It sends visitors to YouTube, ranks for "*&lt;book&gt;* summary" searches, and collects emails for free study notes. It uses the same look as the videos: Anton house text, a bright sky backdrop, a mint floor band and cute toy objects.

**Stack:** Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS 4 · Zod 4 · deployed on Vercel.
**Phase 1 (now):** fully static. No database, no server code, no login.
**Phase 2 (later):** Supabase. Turning it on means adding env keys, not rewriting pages.

---

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local   # optional; the defaults work
npm run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run validate` | Checks every story file against the schema |
| `npm run build` | Validates content, then builds every page statically |
| `npm start` | Serves the production build |
| `npm run lint` | TypeScript type-check |
| `npm run add-story -- <youtube-url>` | Creates a draft story file from a YouTube link |

## Deploy to Vercel

1. Push this repo to GitHub.
2. On [vercel.com/new](https://vercel.com/new), import the repo. Vercel detects Next.js; keep the defaults.
3. Optional: add the environment variable `NEXT_PUBLIC_SITE_URL` with your domain, e.g. `https://risechronicles.com`. Without it, Vercel's production URL is used for canonical links and the sitemap.
4. Click **Deploy**. Every push to `main` redeploys automatically.

From the CLI instead: `npm i -g vercel`, then `vercel` (preview) or `vercel --prod`.

---

## Add a new book

Each story is **one JSON file** in `content/stories/`. Adding a file adds the book page, its card, the sitemap entry, filters, JSON-LD and the social image. Nothing else needs to change.

### The quick way

```bash
npm run add-story -- https://www.youtube.com/watch?v=VIDEO_ID
```

This reads the title and thumbnail from YouTube (oEmbed, no API key) and creates `content/stories/<slug>.json` as a **draft** with:

- the video already filled in (Shorts and Bangla titles are detected automatically),
- the **next unused story colour**,
- empty text fields for you to write.

Then open the file, fill in the text, delete the `"draft": true` line, and run `npm run validate`.

Useful flags:

| Flag | Use |
| --- | --- |
| `--slug the-great-gatsby` | Choose the URL name yourself |
| `--story hamlet` | Add this video (a Short or a Bangla version) to an **existing** story instead of creating a new one |
| `--short` / `--bn` | Force the format or language if auto-detection gets it wrong |

### By hand

Copy `content/stories/_example.json` to `content/stories/<slug>.json` and edit it. The example shows every field. Files that start with `_` are never published.

### The fields

| Field | Notes |
| --- | --- |
| `slug` | URL name, must match the file name: `the-gift-of-the-magi` → `/stories/the-gift-of-the-magi` |
| `title`, `author` | `{ "en": "…", "bn": "…" }`. Bangla is optional |
| `category` | One of the ids in `config/site.ts` (`classic-literature`, `money-mindset`, `life-lessons`) |
| `color` | The next unused colour from the list below, or the book cover's colour |
| `object` | A toy object name from `public/objects/` (see below) |
| `publishedAt` | `YYYY-MM-DD`. The newest story is shown first |
| `publicDomain` | `true` only for public-domain works (Shakespeare, Kafka, O. Henry…) |
| `hook` | One line that makes people want to watch |
| `summary` | **120–150 words**, simple English (Grade 6–8 level), your own words |
| `lessons` | 3–5 items. `title` is one sentence; `body` is two or three short sentences |
| `characters` **or** `keyIdeas` | Characters for novels and plays, key ideas for non-fiction |
| `quote` | **Public-domain works only.** For modern books the page shows a lesson in our own words instead |
| `question` | The closing question from the video |
| `videos` | `{ youtubeId, title, format: "long" \| "short", language: "en" \| "bn", durationSec?, thumbnail, publishedAt? }` |
| `featured` | Optional. Puts this story in the home page "Now showing" slot |
| `seo` | Optional `{ title?, description? }` overrides |

**Shorts and Bangla versions** of a book already on the site go into that book's `videos` list. They do not become new stories. When a story has a Bangla video, every text field needs a `bn` value, and the site builds a full Bangla page at `/stories/<slug>/bn` with an English | বাংলা toggle.

If a file is wrong, the build stops and tells you exactly what to fix, for example:

```
✋ Some story files are not valid yet. Fix these and build again:
  • content/stories/hamlet.json → summary.en: should be 120–150 words (it has 97)
  • content/stories/hamlet.json → quote: quotes are only allowed for public-domain works…
```

### Story colours (in order)

`#5CCFB8` teal · `#FFC94A` sunflower · `#7CB8FF` sky blue · `#FF9E7A` peach · `#B59CFF` lavender · `#7FDC6A` leaf green · `#FF8FBF` pink · `#4FC3E8` aqua

### Toy objects

`open-book`, `book-cover`, `quote-card`, `coin-stack`, `money-jar`, `growth-chart`, `little-house`, `light-bulb`, `brain`, `crown`, `cute-skull`, `apple`, `violin`, `pocket-watch`, `habit-calendar`, `dominoes`, `alarm-clock`, `treasure-chest`, `subscribe-button`

**To add a new object**, drop `public/objects/<name>.svg` into the folder and use `"object": "<name>"`. No code changes. Keep the style:

- `viewBox="0 0 200 200"`, chunky rounded shapes, bright flat colours, a small white shine highlight
- each outline is a **darker shade of the shape's own colour**, never black
- optional motion inside the SVG `<style>`, always ending with
  `@media (prefers-reduced-motion: reduce){*{animation:none!important}}`

---

## How it is built

```
app/                    Routes (all statically generated)
  page.tsx              Home
  stories/page.tsx      Library: search, filters, "load more" after 24
  stories/[slug]/       Book page (+ bn/ for Bangla, + OG image)
  shorts/  about/       Shorts grid, About
  sitemap.ts robots.ts  Built from the repository
components/
  ui/                   HouseText, buttons, SubscribePill, Badge, Chip, ChapterBadge
  brand/                Backdrop, FloorBand, ChapterHeader, ToyObject, Rays, Character
  story/                Cards, LiteYouTube, lessons, caption highlight, library browser
  engage/               Study-notes form, next-story poll (talk only to services)
  layout/               Shell, header, end-screen footer
config/site.ts          Brand: name, links, categories, colours, nav, poll, email setup
content/stories/        One JSON file per story
content/i18n/           UI strings: en.json, bn.json
lib/schema/story.ts     The Zod schema; TypeScript types come from it
lib/data/               StoryRepository interface + File and Supabase adapters
lib/services/           SubscribeService + PollService, static and Supabase adapters
public/objects/         Toy-object SVG library
public/characters/      Flat-vector characters
supabase/schema.sql     Phase 2 database (not run yet)
scripts/                validate-content.ts, add-story.ts
```

**Rules that keep it scalable:**

- Pages never read files. They call `getStoryRepository()` from `lib/data`, which returns a `StoryRepository` (`listStories`, `getStory`, `listCategories`).
- Client components never call a backend directly. They use `getSubscribeService()` and `getPollService()` from `lib/services`.
- Everything about the brand lives in `config/site.ts`.
- The schema is the single source of truth. A bad content file fails the build.
- It works the same with 0, 1 or 500 stories. With 0 stories you see friendly empty states. The library pages its grid 24 at a time.

---

## Where to plug in the email service

Open `config/site.ts` → `subscribe`, and fill in **one** of these:

```ts
subscribe: {
  hostedFormUrl: 'https://formspree.io/f/xxxxxxx', // any form endpoint that accepts POST
  mailto: '',                                       // or an inbox: opens the visitor's email app
  studyNotesPdf: '',                                // link shown after sign-up
},
```

- **`hostedFormUrl`**: the form POSTs `name`, `email`, `source` and `language`. This works with Formspree, Basin, Getform, Tally and similar services. For Buttondown, ConvertKit or Mailchimp, use their form-action URL.
- **`mailto`**: no service needed. The visitor's email app opens with a ready-made message.
- **Both empty (the current state)**: the form politely says the notes are almost ready and points to the YouTube Subscribe button.

The logic is in `lib/services/static-subscribe.ts`. The form component never needs to change.

Also in `config/site.ts`: set `social.facebook` to show the Facebook link in the footer.

---

## Switching on Supabase (Phase 2)

1. Create a Supabase project. In the **SQL editor**, run `supabase/schema.sql`. It creates `stories`, `story_lessons`, `story_characters`, `story_videos`, `categories`, `subscribers`, `poll_options` and `poll_votes`, with row-level security: visitors can read content, and can only *insert* subscribers and votes.
2. Import your stories. Each JSON file maps one-to-one onto the tables. Text fields stay `{ "en", "bn" }` JSON.
3. Set these environment variables locally (`.env.local`) and on Vercel:
   ```
   DATA_SOURCE=supabase
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. Redeploy. The study-notes form now writes to `subscribers`, and the poll writes to `poll_votes` and shows live totals from the `poll_results` view.
5. Optional: to refresh pages without redeploying, add one line to a page, e.g. `export const revalidate = 3600`. All data fetching already happens in async server components.

The Supabase code lives in `lib/data/supabase-repository.ts`, `lib/data/supabase-client.ts`, `lib/services/supabase-subscribe.ts` and `lib/services/supabase-poll.ts`. Look for the `TODO`s there. Supabase is only loaded when `DATA_SOURCE=supabase`.

---

## Notes

- **YouTube embeds** use a facade: the thumbnail shows first, and the privacy-enhanced player loads only on click.
- **Motion** respects `prefers-reduced-motion`: no drift, float, rays or bouncing.
- **Fonts**: Anton (house text), Fredoka (UI), Nunito (reading text) and Hind Siliguri (Bangla) are self-hosted through `next/font`. `assets/fonts/Anton-Regular.ttf` (SIL Open Font License) is used for social images.
- **Static export**: `STATIC_EXPORT=1 npm run build` writes a plain `out/` folder. This needs at least one published story. Vercel does not need it.
