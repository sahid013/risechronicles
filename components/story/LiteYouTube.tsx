'use client';

import { useState } from 'react';

interface LiteYouTubeProps {
  id: string;
  title: string;
  /** Accessible label for the play button, e.g. "Play video: Hamlet". */
  playLabel: string;
  vertical?: boolean;
  thumbnail?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Lightweight YouTube facade: shows the thumbnail first and only loads the
 * real (privacy-enhanced) player when the visitor clicks play.
 */
export function LiteYouTube({ id, title, playLabel, vertical, thumbnail, priority, className = '' }: LiteYouTubeProps) {
  const [active, setActive] = useState(false);
  const [warm, setWarm] = useState(false);
  const thumb = thumbnail ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const aspect = vertical ? 'aspect-[9/16]' : 'aspect-video';

  return (
    <div className={`relative overflow-hidden rounded-[22px] border-4 border-plum bg-plum shadow-[0_6px_0_var(--purple)] ${aspect} ${className}`}>
      {warm && (
        <>
          <link rel="preconnect" href="https://www.youtube-nocookie.com" />
          <link rel="preconnect" href="https://i.ytimg.com" />
        </>
      )}
      {active ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          onPointerEnter={() => setWarm(true)}
          onFocus={() => setWarm(true)}
          aria-label={playLabel}
          className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:shadow-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnails are already optimised */}
          <img
            src={thumb}
            alt=""
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            width={vertical ? 360 : 480}
            height={vertical ? 640 : 360}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-plum/45 via-transparent to-transparent" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 grid h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-plum bg-story-yellow shadow-[0_5px_0_var(--purple)] transition-transform duration-300 ease-out group-hover:scale-110"
          >
            <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8" aria-hidden="true">
              <path d="M7 4.5v15l12.5-7.5z" fill="#2A0F45" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
