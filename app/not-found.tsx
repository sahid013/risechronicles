import { ChapterHeader } from '@/components/brand/ChapterHeader';
import { SiteShell } from '@/components/layout/SiteShell';
import { ButtonLink } from '@/components/ui/Button';
import { getDictionary } from '@/lib/i18n';

export default function NotFound() {
  const t = getDictionary('en');
  return (
    <SiteShell locale="en">
      <section className="mx-auto mt-16 max-w-4xl px-4 sm:px-6">
        <ChapterHeader as="h1" badge={t.notFound.badge} title={t.notFound.title} object="cute-skull" color="#FF8FBF" priority>
          <p className="prose-read mt-4">{t.notFound.text}</p>
          <div className="mt-6">
            <ButtonLink href="/stories">{t.notFound.home} →</ButtonLink>
          </div>
        </ChapterHeader>
      </section>
    </SiteShell>
  );
}
