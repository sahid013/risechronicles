import type { StudyNotesLabels } from '@/components/engage/StudyNotesForm';
import type { PollLabels } from '@/components/engage/NextStoryPoll';
import type { LibraryLabels } from '@/components/story/LibraryBrowser';
import type { StoryCardLabels } from '@/components/story/StoryCard';
import type { Dictionary } from '@/lib/i18n';

/** Builds the small label objects that client components receive as props. */
export const cardLabels = (t: Dictionary): StoryCardLabels => ({
  watch: t.common.watch,
  readSummary: t.common.readSummary,
  by: t.common.by,
  short: t.common.short,
  watchAria: t.common.watchOnYouTube,
});

export const formLabels = (t: Dictionary): StudyNotesLabels => ({ ...t.form, subscribe: t.common.subscribe });

export const pollLabels = (t: Dictionary): PollLabels => ({
  legend: t.poll.legend,
  vote: t.poll.vote,
  thanks: t.poll.thanks,
  change: t.poll.change,
  localNote: t.poll.localNote,
  votes: t.poll.votes,
});

export const libraryLabels = (t: Dictionary): LibraryLabels => ({
  ...t.library,
  english: t.common.english,
  bangla: t.common.bangla,
  play: t.common.playVideo.replace(': {title}', '').replace('{title}', ''),
  fullStory: t.shorts.fullStory,
});
