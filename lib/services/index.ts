import type { PollService, SubscribeService } from './types';

export type * from './types';
export { EMAIL_PATTERN } from './types';

/**
 * Picks the client-side service implementations. NEXT_PUBLIC_DATA_SOURCE is
 * copied from DATA_SOURCE in next.config.ts. Supabase code is loaded with a
 * dynamic import, so it never ships to the browser in Phase 1.
 */
const useSupabase = process.env.NEXT_PUBLIC_DATA_SOURCE === 'supabase';

export async function getSubscribeService(): Promise<SubscribeService> {
  if (useSupabase) return new (await import('./supabase-subscribe')).SupabaseSubscribeService();
  return new (await import('./static-subscribe')).StaticSubscribeService();
}

export async function getPollService(): Promise<PollService> {
  if (useSupabase) return new (await import('./supabase-poll')).SupabasePollService();
  return new (await import('./local-poll')).LocalPollService();
}
