import { siteConfig } from '@/config/site';
import { getSupabase } from '@/lib/data/supabase-client';
import type { SubscribeInput, SubscribeResult, SubscribeService } from './types';

/** Phase 2: inserts into the `subscribers` table (RLS: insert-only for visitors). */
export class SupabaseSubscribeService implements SubscribeService {
  async subscribe(input: SubscribeInput): Promise<SubscribeResult> {
    const { error } = await getSupabase()
      .from('subscribers')
      .insert({ name: input.name, email: input.email.toLowerCase(), source: input.source, locale: input.locale });
    // 23505 = already subscribed. That is fine: treat it as success.
    if (error && error.code !== '23505') return { status: 'error', message: error.message };
    // TODO: trigger the welcome email with the notes (Supabase Edge Function or your email provider).
    return { status: 'ok', downloadUrl: siteConfig.subscribe.studyNotesPdf || undefined };
  }
}
