import Link from 'next/link';
import type { ShortCardData } from '@/lib/stories';
import { LiteYouTube } from './LiteYouTube';

/** A 9:16 Short that plays in place, with a link to the full story. */
export function ShortCard({ short, playLabel, fullStoryLabel }: { short: ShortCardData; playLabel: string; fullStoryLabel: string }) {
  return (
    <figure className="flex flex-col gap-3">
      <LiteYouTube id={short.youtubeId} title={short.title} playLabel={`${playLabel}: ${short.title}`} vertical thumbnail={short.thumbnail} />
      <figcaption className="flex flex-col gap-1">
        <span className="font-ui text-base font-semibold leading-snug text-plum">{short.title}</span>
        <Link href={`/stories/${short.storySlug}`} className="font-ui text-sm font-semibold text-plum underline decoration-2 underline-offset-4 hover:decoration-[var(--yellow)]">
          {fullStoryLabel}
        </Link>
      </figcaption>
    </figure>
  );
}
