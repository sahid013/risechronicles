import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StoryPage } from '@/components/story/StoryPage';
import { getStoryRepository } from '@/lib/data';
import { storyMetadata } from '@/lib/seo';
import { hasBangla, nextStory } from '@/lib/stories';

// Bangla version of a book page. Only built for stories that have a Bangla video
// (the schema then guarantees every text field has Bangla).
export const dynamicParams = false;

export async function generateStaticParams() {
  const stories = await (await getStoryRepository()).listStories({ language: 'bn' });
  return stories.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await (await getStoryRepository()).getStory(slug);
  return story && hasBangla(story) ? storyMetadata(story, 'bn') : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const repo = await getStoryRepository();
  const [story, all] = await Promise.all([repo.getStory(slug), repo.listStories({ language: 'bn' })]);
  if (!story || !hasBangla(story)) notFound();
  return <StoryPage story={story} locale="bn" next={nextStory(all, slug)} />;
}
