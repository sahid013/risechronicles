'use client';

import { useEffect, useState } from 'react';
import { getPollService, type PollResults } from '@/lib/services';

export interface PollOption {
  id: string;
  label: string;
  object: string;
}

export interface PollLabels {
  legend: string;
  vote: string;
  thanks: string;
  change: string;
  localNote: string;
  votes: string;
}

/** "Vote for the next story". Talks to PollService only (localStorage now, Supabase later). */
export function NextStoryPoll({ pollId, options, labels }: { pollId: string; options: PollOption[]; labels: PollLabels }) {
  const [results, setResults] = useState<PollResults>({ counts: null, myVote: null });
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    getPollService()
      .then((s) => s.getResults(pollId))
      .then((r) => {
        if (!alive) return;
        setResults(r);
        setSelected(r.myVote);
      });
    return () => {
      alive = false;
    };
  }, [pollId]);

  async function vote() {
    if (!selected) return;
    setBusy(true);
    const service = await getPollService();
    setResults(await service.vote(pollId, selected));
    setBusy(false);
  }

  const total = results.counts ? Object.values(results.counts).reduce((a, b) => a + b, 0) : 0;
  const votedLabel = options.find((o) => o.id === results.myVote)?.label;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void vote();
      }}
    >
      <fieldset>
        <legend className="sr-only">{labels.legend}</legend>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {options.map((o) => {
            const checked = selected === o.id;
            const count = results.counts?.[o.id] ?? 0;
            const pct = total ? Math.round((count / total) * 100) : 0;
            return (
              <label
                key={o.id}
                className={`lift relative flex cursor-pointer flex-col items-center gap-2 rounded-[22px] border-4 border-plum p-4 text-center shadow-[0_4px_0_var(--purple)] has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-plum ${checked ? 'bg-story-yellow' : 'bg-cream hover:bg-white'}`}
              >
                <input type="radio" name="next-story" value={o.id} checked={checked} onChange={() => setSelected(o.id)} className="sr-only" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/objects/${o.object}.svg`} alt="" aria-hidden="true" width={72} height={72} loading="lazy" className="h-[72px] w-[72px]" />
                <span className="font-ui text-base font-semibold leading-tight text-plum sm:text-lg">{o.label}</span>
                {results.counts && (
                  <span className="font-ui text-sm font-semibold text-plum/80">
                    {pct}% · {labels.votes.replace('{n}', String(count))}
                  </span>
                )}
                {checked && (
                  <span aria-hidden="true" className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full border-[3px] border-plum bg-white font-bold text-plum">
                    ✓
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!selected || busy || selected === results.myVote}
          className="min-h-12 rounded-full border-[3px] border-plum bg-story-yellow px-7 font-ui text-lg font-semibold text-plum shadow-[0_4px_0_var(--purple)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {labels.vote}
        </button>
        <p role="status" aria-live="polite" className="font-ui text-base font-semibold text-plum">
          {votedLabel ? (
            <>
              {labels.thanks.replace('{option}', votedLabel)} {results.counts ? '' : labels.localNote}{' '}
              <span className="font-normal">{labels.change}</span>
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
