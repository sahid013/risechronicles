import { siteConfig } from '@/config/site';
import { OG_SIZE, renderChapterScreen } from '@/lib/og';

export const alt = `${siteConfig.name}: ${siteConfig.tagline.en}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image() {
  return renderChapterScreen({ badge: 'Animated book summaries', title: 'Famous Stories. Simple Words. Real Lessons.', object: 'open-book' });
}
