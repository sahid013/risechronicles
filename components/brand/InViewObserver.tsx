'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Starts entry animations ([data-animate]) when elements scroll into view.
 * - Anything already on screen is revealed immediately (no waiting on observers).
 * - IntersectionObserver handles the rest, with a light scroll check as a backup.
 * Without JS, nothing is hidden at all (see `.js` in globals.css).
 */
export function InViewObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const reveal = (el: Element) => {
      el.setAttribute('data-inview', '');
      io.unobserve(el);
    };
    const onScreen = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.95 && r.bottom > 0;
    };
    const pending = () => document.querySelectorAll('[data-animate]:not([data-inview])');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && reveal(e.target)), {
      rootMargin: '0px 0px -5% 0px',
    });
    const scan = () => pending().forEach((el) => (onScreen(el) ? reveal(el) : io.observe(el)));
    scan();

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        pending().forEach((el) => onScreen(el) && reveal(el));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);
  return null;
}
