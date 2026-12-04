import { getStoryRepository } from '@/lib/data';
import { OG_SIZE, renderChapterScreen } from '@/lib/og';
import { categoryLabel } from '@/lib/stories';

export const alt = 'Animated book summary';
export const size = OG_SIZE;
export const contentType = 'image/png';

export async function generateStaticParams() {
  const stories = await (await getStoryRepository()).listStories();
  return stories.map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = await (await getStoryRepository()).getStory(slug);
  if (!story) return renderChapterScreen({ badge: 'Rise Chronicles', title: 'Famous Stories, Explained Simply', object: 'open-book' });
  return renderChapterScreen({
    badge: categoryLabel(story.category, 'en'),
    title: `${story.title.en} Summary`,
    subtitle: `by ${story.author.en}`,
    color: story.color,
    object: story.object,
  });
}
