import { getSupabase } from '@/lib/data/supabase-client';
import type { PollResults, PollService } from './types';

/**
 * Phase 2: votes go into `poll_votes` (insert-only), totals come from the
 * `poll_results` view. The browser still remembers its own vote locally.
 */
const key = (pollId: string) => `rc-poll:${pollId}`;

function myVote(pollId: string): string | null {
  try {
    return window.localStorage.getItem(key(pollId));
  } catch {
    return null;
  }
}

export class SupabasePollService implements PollService {
  async getResults(pollId: string): Promise<PollResults> {
    const { data, error } = await getSupabase().from('poll_results').select('option_id, votes').eq('poll_id', pollId);
    if (error) return { counts: null, myVote: myVote(pollId) };
    const counts = Object.fromEntries((data ?? []).map((r: { option_id: string; votes: number }) => [r.option_id, r.votes]));
    return { counts, myVote: myVote(pollId) };
  }

  async vote(pollId: string, optionId: string): Promise<PollResults> {
    // TODO: add a voter fingerprint / captcha if you see spam.
    await getSupabase().from('poll_votes').insert({ poll_id: pollId, option_id: optionId });
    try {
      window.localStorage.setItem(key(pollId), optionId);
    } catch {
      /* ignore */
    }
    return this.getResults(pollId);
  }
}
