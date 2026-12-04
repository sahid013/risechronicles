'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ShortCardData, StoryCardData } from '@/lib/stories';
import { ShortCard } from './ShortCard';
import { StoryCard, type StoryCardLabels } from './StoryCard';

type Format = 'all' | 'long' | 'short';
type Lang = 'all' | 'en' | 'bn';
type Sort = 'newest' | 'title';

export interface LibraryLabels {
  search: string;
  searchPlaceholder: string;
  category: string;
  language: string;
  format: string;
  sort: string;
  allShelves: string;
  allLanguages: string;
  allFormats: string;
  longOnly: string;
  shortsOnly: string;
  sortNewest: string;
  sortTitle: string;
  results: string;
  resultsOne: string;
  noResults: string;
  noResultsHint: string;
  clear: string;
  loadMore: string;
  showing: string;
  english: string;
  bangla: string;
  play: string;
  fullStory: string;
}

interface Props {
  stories: StoryCardData[];
  shorts: ShortCardData[];
  categories: { id: string; label: string }[];
  labels: LibraryLabels;
  cardLabels: StoryCardLabels;
  pageSize: number;
  locale: 'en' | 'bn';
}

const selectClass =
  'min-h-12 w-full rounded-2xl border-[3px] border-plum bg-cream px-3 py-2 font-ui text-base font-semibold text-plum shadow-[0_3px_0_var(--purple)]';

/** Search, filter (shelf, language, format), sort and "load more". Everything is client-side over pre-rendered data. */
export function LibraryBrowser({ stories, shorts, categories, labels, cardLabels, pageSize, locale }: Props) {
  const [q, setQ] = useState('');
  const [shelf, setShelf] = useState('all');
  const [lang, setLang] = useState<Lang>('all');
  const [format, setFormat] = useState<Format>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const [limit, setLimit] = useState(pageSize);

  // Read filters from the URL once (links from the home page shelves use them).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const s = p.get('shelf');
    if (s && categories.some((c) => c.id === s)) setShelf(s);
    const l = p.get('lang');
    if (l === 'en' || l === 'bn') setLang(l);
    const f = p.get('format');
    if (f === 'long' || f === 'short') setFormat(f);
    const query = p.get('q');
    if (query) setQ(query);
  }, [categories]);

  // Keep the URL in sync so filtered views can be shared.
  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (shelf !== 'all') p.set('shelf', shelf);
    if (lang !== 'all') p.set('lang', lang);
    if (format !== 'all') p.set('format', format);
    const qs = p.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
    setLimit(pageSize);
  }, [q, shelf, lang, format, pageSize]);

  const needle = q.trim().toLowerCase();
  const matchesText = (...fields: string[]) => !needle || fields.some((f) => f.toLowerCase().includes(needle));

  const storyResults = useMemo(() => {
    const list = stories.filter(
      (s) =>
        (shelf === 'all' || s.category === shelf) &&
        (lang === 'all' || s.languages.includes(lang)) &&
        (format !== 'long' || s.hasLong) &&
        matchesText(s.title, s.author, s.hook, s.categoryLabel),
    );
    return sort === 'title' ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stories, shelf, lang, format, sort, needle]);

  const shortResults = useMemo(() => {
    const shelfOf = new Map(stories.map((s) => [s.slug, s.category]));
    const list = shorts.filter(
      (s) =>
        (shelf === 'all' || shelfOf.get(s.storySlug) === shelf) &&
        (lang === 'all' || s.language === lang) &&
        matchesText(s.title, s.storyTitle),
    );
    return sort === 'title' ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shorts, stories, shelf, lang, sort, needle]);

  const showStories = format !== 'short';
  const showShorts = format !== 'long';
  const total = (showStories ? storyResults.length : 0) + (showShorts ? shortResults.length : 0);
  const visibleStories = showStories ? storyResults.slice(0, limit) : [];
  const visibleShorts = showShorts ? shortResults.slice(0, Math.max(0, limit - visibleStories.length)) : [];
  const shown = visibleStories.length + visibleShorts.length;
  const filtered = q || shelf !== 'all' || lang !== 'all' || format !== 'all';

  const clear = () => {
    setQ('');
    setShelf('all');
    setLang('all');
    setFormat('all');
  };

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-[26px] border-4 border-plum bg-white/80 p-4 shadow-[0_5px_0_var(--purple)] sm:grid-cols-2 sm:p-5 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
          <span className="font-ui text-sm font-semibold text-plum">{labels.search}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.searchPlaceholder} className={`${selectClass} placeholder:text-plum/55`} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-ui text-sm font-semibold text-plum">{labels.category}</span>
          <select value={shelf} onChange={(e) => setShelf(e.target.value)} className={selectClass}>
            <option value="all">{labels.allShelves}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-ui text-sm font-semibold text-plum">{labels.language}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className={selectClass}>
            <option value="all">{labels.allLanguages}</option>
            <option value="en">{labels.english}</option>
            <option value="bn" lang="bn">{labels.bangla}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-ui text-sm font-semibold text-plum">{labels.format}</span>
          <select value={format} onChange={(e) => setFormat(e.target.value as Format)} className={selectClass}>
            <option value="all">{labels.allFormats}</option>
            <option value="long">{labels.longOnly}</option>
            <option value="short">{labels.shortsOnly}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-ui text-sm font-semibold text-plum">{labels.sort}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
            <option value="newest">{labels.sortNewest}</option>
            <option value="title">{labels.sortTitle}</option>
          </select>
        </label>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="font-ui text-base font-semibold text-plum" role="status" aria-live="polite">
          {total === 1 ? labels.resultsOne : labels.results.replace('{n}', String(total))}
        </p>
        {filtered && (
          <button type="button" onClick={clear} className="min-h-11 rounded-full border-[3px] border-plum bg-cream px-4 font-ui font-semibold text-plum shadow-[0_3px_0_var(--purple)]">
            {labels.clear}
          </button>
        )}
      </div>

      {total === 0 ? (
        <div className="mt-6 rounded-[24px] border-4 border-plum bg-cream p-8 text-center shadow-[0_5px_0_var(--purple)]">
          <p className="font-ui text-xl font-semibold text-plum">{labels.noResults}</p>
          <p className="prose-read mt-2">{labels.noResultsHint}</p>
        </div>
      ) : (
        <>
          {visibleStories.length > 0 && (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
              {visibleStories.map((s) => (
                <li key={s.slug}>
                  <StoryCard story={s} labels={cardLabels} headingLevel="h2" locale={locale} />
                </li>
              ))}
            </ul>
          )}
          {visibleShorts.length > 0 && (
            <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5" role="list">
              {visibleShorts.map((s) => (
                <li key={s.youtubeId}>
                  <ShortCard short={s} playLabel={labels.play} fullStoryLabel={labels.fullStory.replace('{title}', s.storyTitle)} />
                </li>
              ))}
            </ul>
          )}
          {shown < total && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <p className="font-ui text-sm font-semibold text-plum/80">{labels.showing.replace('{shown}', String(shown)).replace('{total}', String(total))}</p>
              <button
                type="button"
                onClick={() => setLimit((l) => l + pageSize)}
                className="min-h-12 rounded-full border-[3px] border-plum bg-story-yellow px-6 font-ui text-lg font-semibold text-plum shadow-[0_4px_0_var(--purple)]"
              >
                {labels.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
