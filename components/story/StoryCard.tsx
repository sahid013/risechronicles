import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ToyObject } from '@/components/brand/ToyObject';
import { Badge } from '@/components/ui/Badge';
import { HouseText } from '@/components/ui/HouseText';
import { tint } from '@/lib/color';
import type { StoryCardData } from '@/lib/stories';

export interface StoryCardLabels {
  watch: string;
  readSummary: string;
  by: string; // "by {author}"
  short: string;
  watchAria: string; // "Watch on YouTube"
}

/** A chapter screen in miniature: tinted with the book's colour, its toy object, Anton title. */
export function StoryCard({ story, labels, headingLevel = 'h3', locale = 'en' }: { story: StoryCardData; labels: StoryCardLabels; headingLevel?: 'h2' | 'h3'; locale?: 'en' | 'bn' }) {
  const href = locale === 'bn' && story.languages.includes('bn') ? `/stories/${story.slug}/bn` : `/stories/${story.slug}`;
  const style = { '--story': story.color, background: tint(story.color, 0.55) } as CSSProperties;
  return (
    <article className="lift flex h-full flex-col overflow-hidden rounded-[26px] border-4 border-plum bg-cream shadow-[0_6px_0_var(--purple)]">
      <div className="relative flex h-40 items-end justify-between gap-2 overflow-hidden px-4 pb-0 pt-4" style={style}>
        <span aria-hidden="true" className="backdrop__dots opacity-70" />
        <div className="relative flex flex-wrap gap-1.5 self-start">
          <Badge tone="white">{story.categoryLabel}</Badge>
          {story.duration && <Badge tone="white">{story.duration}</Badge>}
          {!story.hasLong && story.hasShort && <Badge tone="yellow">{labels.short}</Badge>}
          {story.languages.includes('bn') && (
            <Badge tone="yellow">
              <span lang="bn">বাংলা</span>
            </Badge>
          )}
        </div>
        <span className="relative -mb-1 shrink-0">
          <ToyObject name={story.object} size={104} entry="none" idle="float" />
        </span>
        <span aria-hidden="true" className="floor-band absolute inset-x-0 bottom-0 h-5 border-t-[3px]" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <HouseText as={headingLevel} size="sm" fill="story" style={{ '--story': story.color } as CSSProperties}>
          <Link href={href}>{story.title}</Link>
        </HouseText>
        <p className="font-ui text-[0.95rem] font-semibold text-plum/80">{labels.by.replace('{author}', story.author)}</p>
        <p className="font-body text-[1rem] leading-relaxed text-plum/85">{story.hook}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <a
            href={story.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${labels.watchAria}: ${story.title}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-[3px] border-plum bg-story-yellow px-4 py-1.5 font-ui font-semibold text-plum shadow-[0_3px_0_var(--purple)] hover:-translate-y-0.5"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
            {labels.watch}
          </a>
          <Link
            href={href}
            aria-label={`${labels.readSummary}: ${story.title}`}
            className="inline-flex min-h-11 items-center rounded-full border-[3px] border-plum bg-white px-4 py-1.5 font-ui font-semibold text-plum shadow-[0_3px_0_var(--purple)] hover:-translate-y-0.5"
          >
            {labels.readSummary}
          </Link>
        </div>
      </div>
    </article>
  );
}
