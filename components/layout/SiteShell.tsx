import type { CSSProperties, ReactNode } from 'react';
import { Backdrop } from '@/components/brand/Backdrop';
import { getStoryRepository } from '@/lib/data';
import type { Locale } from '@/lib/i18n';
import { lineupObjects } from '@/lib/stories';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/**
 * Wraps every page: backdrop (optionally tinted), header, main and the end-screen footer.
 * Lives in the page (not the root layout) so a Bangla page can render a fully Bangla shell.
 */
export async function SiteShell({ locale = 'en', tint, current, children }: { locale?: Locale; tint?: string; current?: string; children: ReactNode }) {
  const stories = await (await getStoryRepository()).listStories();
  return (
    <div lang={locale} style={tint ? ({ '--story': tint } as CSSProperties) : undefined}>
      <Backdrop tint={tint} />
      <SiteHeader locale={locale} current={current} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <SiteFooter locale={locale} lineup={lineupObjects(stories)} />
    </div>
  );
}
