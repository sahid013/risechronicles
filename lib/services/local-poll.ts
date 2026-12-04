import type { PollResults, PollService } from './types';

/**
 * Phase 1: remembers the visitor's vote in this browser only.
 * It cannot count other people's votes, so counts are null.
 */
const key = (pollId: string) => `rc-poll:${pollId}`;

function read(pollId: string): string | null {
  try {
    return window.localStorage.getItem(key(pollId));
  } catch {
    return null;
  }
}

export class LocalPollService implements PollService {
  async getResults(pollId: string): Promise<PollResults> {
    return { counts: null, myVote: read(pollId) };
  }

  async vote(pollId: string, optionId: string): Promise<PollResults> {
    try {
      window.localStorage.setItem(key(pollId), optionId);
    } catch {
      /* private mode: the vote still shows for this visit */
    }
    return { counts: null, myVote: optionId };
  }
}
