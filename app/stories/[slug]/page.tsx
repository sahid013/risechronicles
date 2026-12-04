import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StoryPage } from '@/components/story/StoryPage';
import { getStoryRepository } from '@/lib/data';
import { storyMetadata } from '@/lib/seo';
import { nextStory } from '@/lib/stories';

// Every story is pre-rendered at build time. Unknown slugs are a 404.
// Turn on ISR later with one line, e.g.: export const revalidate = 3600;
export const dynamicParams = false;

export async function generateStaticParams() {
  const stories = await (await getStoryRepository()).listStories();
  return stories.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await (await getStoryRepository()).getStory(slug);
  return story ? storyMetadata(story, 'en') : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const repo = await getStoryRepository();
  const [story, all] = await Promise.all([repo.getStory(slug), repo.listStories()]);
  if (!story) notFound();
  return <StoryPage story={story} locale="en" next={nextStory(all, slug)} />;
}
