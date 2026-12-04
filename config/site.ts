/**
 * Everything about the brand lives here. Components read from this file and
 * never hard-code the channel name, links, colours or categories.
 */

export type Locale = 'en' | 'bn';
export type Localized = { en: string; bn?: string };

export interface CategoryConfig {
  /** URL-safe id, used in content files: "category": "classic-literature" */
  id: string;
  label: Localized;
  description: Localized;
  /** Toy object shown for this shelf. Must exist in /public/objects. */
  object: string;
}

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

export const siteConfig = {
  name: 'Rise Chronicles',
  handle: '@risechronicles-007',
  url: resolveSiteUrl(),
  positioning: {
    en: 'Famous stories, explained simply, with the lesson that matters.',
    bn: 'বিখ্যাত গল্প, সহজ ভাষায়, সেই শিক্ষাটা সহ যা সত্যিই কাজে লাগে।',
  },
  tagline: {
    en: 'Famous Stories. Simple Words. Real Lessons.',
    bn: 'বিখ্যাত গল্প। সহজ কথা। আসল শিক্ষা।',
  },

  youtube: {
    /** Used to read the channel's public video feed (no API key needed). */
    channelId: 'UC1HA621nUZCThddrISJjfSA',
    channelUrl: 'https://www.youtube.com/@risechronicles-007',
    subscribeUrl: 'https://www.youtube.com/@risechronicles-007?sub_confirmation=1',
    shortsUrl: 'https://www.youtube.com/@risechronicles-007/shorts',
  },

  /** Leave a link empty ('') to hide it. */
  social: {
    youtube: 'https://www.youtube.com/@risechronicles-007',
    facebook: '', // TODO: paste your Facebook page URL here
  },

  nav: [
    { href: '/', label: 'nav.home' },
    { href: '/stories', label: 'nav.stories' },
    { href: '/shorts', label: 'nav.shorts' },
    { href: '/about', label: 'nav.about' },
  ],

  categories: [
    {
      id: 'classic-literature',
      label: { en: 'Classic Literature', bn: 'ক্লাসিক সাহিত্য' },
      description: {
        en: 'Plays, novels and short stories that people still talk about.',
        bn: 'নাটক, উপন্যাস আর ছোটগল্প, যেগুলো নিয়ে মানুষ আজও কথা বলে।',
      },
      object: 'book-cover',
    },
    {
      id: 'money-mindset',
      label: { en: 'Money & Mindset', bn: 'টাকা ও মানসিকতা' },
      description: {
        en: 'Big ideas about money, habits and thinking, made simple.',
        bn: 'টাকা, অভ্যাস আর চিন্তা নিয়ে বড় ভাবনা, সহজ করে।',
      },
      object: 'coin-stack',
    },
    {
      id: 'life-lessons',
      label: { en: 'Life Lessons', bn: 'জীবনের শিক্ষা' },
      description: {
        en: 'Stories that teach you something you can use tomorrow.',
        bn: 'এমন গল্প, যার শিক্ষা কালই কাজে লাগাতে পারবে।',
      },
      object: 'light-bulb',
    },
  ] satisfies readonly CategoryConfig[],

  /** Each new book takes the next unused colour, in this order. */
  storyColors: [
    { name: 'teal', hex: '#5CCFB8' },
    { name: 'sunflower', hex: '#FFC94A' },
    { name: 'sky blue', hex: '#7CB8FF' },
    { name: 'peach', hex: '#FF9E7A' },
    { name: 'lavender', hex: '#B59CFF' },
    { name: 'leaf green', hex: '#7FDC6A' },
    { name: 'pink', hex: '#FF8FBF' },
    { name: 'aqua', hex: '#4FC3E8' },
  ],

  /** Brand palette (also mirrored as CSS tokens in app/globals.css). */
  colors: {
    purple: '#2A0F45',
    yellow: '#FFD21F',
    gold: '#F5C242',
    goldDeep: '#D99A1E',
    cream: '#FFFAF0',
    white: '#FFFFFF',
    youtubeRed: '#E8303F',
    sky: ['#BFE8FF', '#DFF4FF', '#F4FBFF'] as const,
    mint: ['#CFEEDE', '#B5E2CB'] as const,
    blobs: ['#FFFFFF', '#FFE9A8', '#C6F0FF', '#FFD6E4'] as const,
  },

  /** Toy objects that float out of the hero book. */
  heroObjects: ['crown', 'money-jar', 'apple', 'violin'],

  /** Shown in the footer line-up when there are no stories yet. */
  defaultLineup: ['book-cover', 'crown', 'coin-stack', 'apple', 'light-bulb', 'pocket-watch'],

  /** "Vote for the next story" poll. */
  poll: {
    id: 'next-story-1',
    options: [
      { id: 'macbeth', label: { en: 'Macbeth', bn: 'ম্যাকবেথ' }, object: 'crown' },
      { id: 'animal-farm', label: { en: 'Animal Farm', bn: 'অ্যানিমেল ফার্ম' }, object: 'little-house' },
      { id: '1984', label: { en: '1984', bn: '১৯৮৪' }, object: 'brain' },
      { id: 'old-man-and-the-sea', label: { en: 'The Old Man and the Sea', bn: 'দ্য ওল্ড ম্যান অ্যান্ড দ্য সি' }, object: 'treasure-chest' },
    ],
  },

  /**
   * Study-notes sign-up (static mode). Pick ONE:
   * - hostedFormUrl: a form endpoint that accepts POST (Formspree, Buttondown, Tally, ConvertKit…).
   * - mailto: an inbox address; the form opens the visitor's email app with a pre-filled message.
   * If both are empty, the form explains that notes are coming soon and points to YouTube.
   */
  subscribe: {
    hostedFormUrl: '', // TODO: e.g. 'https://formspree.io/f/xxxxxxx'
    mailto: '', // TODO: e.g. 'notes@your-domain.com'
    studyNotesPdf: '', // TODO: a link to the PDF, sent after sign-up. Empty = "coming soon".
  },

  library: { pageSize: 24 },
} as const;

export type SiteConfig = typeof siteConfig;
export const categoryIds = siteConfig.categories.map((c) => c.id);
