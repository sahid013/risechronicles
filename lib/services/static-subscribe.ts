import { siteConfig } from '@/config/site';
import type { SubscribeInput, SubscribeResult, SubscribeService } from './types';

/**
 * Phase 1: no database. Uses whatever is set in config/site.ts → subscribe:
 *  - hostedFormUrl: POSTs the form there (Formspree, Buttondown, Tally…)
 *  - mailto: opens the visitor's email app with a ready-made message
 */
export class StaticSubscribeService implements SubscribeService {
  async subscribe(input: SubscribeInput): Promise<SubscribeResult> {
    const { hostedFormUrl, mailto, studyNotesPdf } = siteConfig.subscribe;
    const downloadUrl = studyNotesPdf || undefined;

    if (hostedFormUrl) {
      try {
        const body = new FormData();
        body.set('name', input.name);
        body.set('email', input.email);
        body.set('source', input.source);
        body.set('language', input.locale);
        const res = await fetch(hostedFormUrl, { method: 'POST', body, headers: { Accept: 'application/json' } });
        if (!res.ok) return { status: 'error', message: `The form service answered ${res.status}.` };
        return { status: 'ok', downloadUrl };
      } catch {
        return { status: 'error', message: 'We could not reach the form service.' };
      }
    }

    if (mailto) {
      const subject = encodeURIComponent('Send me the free study notes');
      const body = encodeURIComponent(
        `Hi ${siteConfig.name},\n\nPlease add me to the study-notes list.\n\nName: ${input.name}\nEmail: ${input.email}\nFrom: ${input.source}\n`,
      );
      window.location.href = `mailto:${mailto}?subject=${subject}&body=${body}`;
      return { status: 'handoff' };
    }

    return { status: 'not-configured' };
  }
}
