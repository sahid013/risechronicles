/** Components only ever talk to these interfaces. */

export interface SubscribeInput {
  name: string;
  email: string;
  /** Where the form was used, e.g. "home" or "story:the-gift-of-the-magi". */
  source: string;
  locale: 'en' | 'bn';
}

export type SubscribeResult =
  | { status: 'ok'; downloadUrl?: string }
  /** The browser was handed to the visitor's email app (mailto mode). */
  | { status: 'handoff' }
  /** No email service is set up yet in config/site.ts. */
  | { status: 'not-configured' }
  | { status: 'error'; message: string };

export interface SubscribeService {
  subscribe(input: SubscribeInput): Promise<SubscribeResult>;
}

export interface PollResults {
  /** Votes per option. null when the backend cannot count (local mode). */
  counts: Record<string, number> | null;
  myVote: string | null;
}

export interface PollService {
  getResults(pollId: string): Promise<PollResults>;
  vote(pollId: string, optionId: string): Promise<PollResults>;
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
