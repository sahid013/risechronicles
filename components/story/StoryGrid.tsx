import type { StoryCardData } from '@/lib/stories';
import { StoryCard, type StoryCardLabels } from './StoryCard';

export function StoryGrid({ stories, labels, locale = 'en' }: { stories: StoryCardData[]; labels: StoryCardLabels; locale?: 'en' | 'bn' }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
      {stories.map((s) => (
        <li key={s.slug}>
          <StoryCard story={s} labels={labels} locale={locale} />
        </li>
      ))}
    </ul>
  );
}
