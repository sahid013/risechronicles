import type { CSSProperties } from 'react';
import { HouseText } from '@/components/ui/HouseText';
import { ProgressDots } from '@/components/ui/ProgressDots';

/** 3–5 numbered lesson cards, each with "lesson 2 of 5" progress dots. */
export function LessonCards({ lessons, color, ofLabel }: { lessons: { title: string; body: string }[]; color: string; ofLabel: (i: number, n: number) => string }) {
  return (
    <ol className="grid gap-5 md:grid-cols-2" role="list">
      {lessons.map((l, i) => (
        <li key={i} className="flex gap-4 rounded-[24px] border-4 border-plum bg-cream p-5 shadow-[0_5px_0_var(--purple)] sm:p-6" data-animate="rise" style={{ animationDelay: `${i * 0.08}s` }}>
          <HouseText as="span" size="lg" fill="story" className="w-10 shrink-0 text-center leading-none" style={{ '--story': color } as CSSProperties}>
            {i + 1}
          </HouseText>
          <div className="min-w-0">
            <h3 className="font-ui text-xl font-semibold leading-snug text-plum">{l.title}</h3>
            <p className="prose-read mt-2">{l.body}</p>
            <div className="mt-4">
              <ProgressDots current={i + 1} total={lessons.length} label={ofLabel(i + 1, lessons.length)} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
