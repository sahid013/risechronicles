'use client';

import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';
import { ToyObject } from '@/components/brand/ToyObject';
import { CaptionHighlight } from './CaptionHighlight';

export interface CarouselLesson {
  text: string;
  storyTitle: string;
  href: string;
  color: string;
  object: string;
}

/** "The lesson that matters": one sentence per story, in the caption-highlight style. */
export function LessonCarousel({ lessons, labels }: { lessons: CarouselLesson[]; labels: { prev: string; next: string; from: string; region: string } }) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLUListElement>(null);

  const go = (i: number) => {
    const n = (i + lessons.length) % lessons.length;
    setIndex(n);
    const el = track.current?.children[n] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== index) setIndex(n);
  };

  return (
    <section aria-roledescription="carousel" aria-label={labels.region}>
      <ul ref={track} onScroll={onScroll} className="scroller flex snap-x overflow-x-auto" role="list">
        {lessons.map((l, i) => (
          <li
            key={l.href + i}
            className="w-full shrink-0 px-1 py-2"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${lessons.length}`}
            aria-hidden={i !== index}
          >
            <div
              className="relative flex min-h-[280px] flex-col justify-between gap-6 overflow-hidden rounded-[28px] border-4 border-plum p-6 shadow-[0_6px_0_var(--purple)] sm:flex-row sm:items-center sm:p-10"
              style={{ background: `linear-gradient(160deg, ${l.color}, color-mix(in srgb, ${l.color} 55%, white))`, '--story': l.color } as CSSProperties}
            >
              <span aria-hidden="true" className="backdrop__dots opacity-60" />
              <div className="relative flex-1">
                <CaptionHighlight text={l.text} size="md" play={i === index} />
                <Link
                  href={l.href}
                  tabIndex={i === index ? 0 : -1}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border-[3px] border-plum bg-cream px-4 py-1.5 font-ui font-semibold text-plum shadow-[0_3px_0_var(--purple)]"
                >
                  {labels.from.replace('{title}', l.storyTitle)} →
                </Link>
              </div>
              <span className="relative self-end sm:self-center">
                <ToyObject name={l.object} size={120} entry="none" idle="sway" />
              </span>
            </div>
          </li>
        ))}
      </ul>
      {lessons.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(index - 1)} aria-label={labels.prev} className="grid h-12 w-12 place-items-center rounded-full border-[3px] border-plum bg-cream font-ui text-xl font-bold text-plum shadow-[0_3px_0_var(--purple)]">
            ←
          </button>
          <div className="flex gap-1.5" aria-hidden="true">
            {lessons.map((_, i) => (
              <span key={i} className={`block h-3 rounded-full border-2 border-plum transition-all ${i === index ? 'w-7 bg-story-yellow' : 'w-3 bg-white'}`} />
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label={labels.next} className="grid h-12 w-12 place-items-center rounded-full border-[3px] border-plum bg-cream font-ui text-xl font-bold text-plum shadow-[0_3px_0_var(--purple)]">
            →
          </button>
        </div>
      )}
    </section>
  );
}
