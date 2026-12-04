'use client';

import { useEffect, useRef, useState } from 'react';
import { HouseText, type HouseSize } from '@/components/ui/HouseText';

/**
 * The Shorts caption style: words appear one by one, the current word turns
 * yellow, then settles to cream. Starts when visible. Full text is always in
 * the DOM, so screen readers and search engines read it normally.
 */
export function CaptionHighlight({ text, size = 'md', as = 'p', play = true, lang }: { text: string; size?: HouseSize; as?: 'p' | 'h3' | 'blockquote'; play?: boolean; lang?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(-1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(words.length);
      return;
    }
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setVisible(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [words.length]);

  useEffect(() => {
    if (!visible || !play) return;
    setStep(0);
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setStep(i);
      if (i >= words.length) window.clearInterval(timer);
    }, 260);
    return () => window.clearInterval(timer);
  }, [visible, play, text, words.length]);

  const Inner = (
    <HouseText as="span" size={size} lang={lang}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="caption-word" data-state={i < step ? 'shown' : i === step ? 'current' : 'hidden'}>
            {w}
          </span>{' '}
        </span>
      ))}
    </HouseText>
  );

  const Tag = as;
  return (
    <Tag ref={ref as never} aria-label={text}>
      <span aria-hidden="true">{Inner}</span>
    </Tag>
  );
}
