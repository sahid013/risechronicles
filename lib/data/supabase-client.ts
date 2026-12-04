import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * The ONLY place that creates a Supabase client. Imported only by the
 * Supabase adapters (SupabaseStoryRepository, SupabaseSubscribeService,
 * SupabasePollService), so Phase 1 never touches it.
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      'DATA_SOURCE is "supabase" but NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are missing. Add them to .env.local (and to Vercel).',
    );
  }
  client = createClient(url, anonKey, { auth: { persistSession: false } });
  return client;
}
