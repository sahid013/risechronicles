'use client';

import { useId, useState, type FormEvent } from 'react';
import { siteConfig } from '@/config/site';
import { EMAIL_PATTERN, getSubscribeService, type SubscribeResult } from '@/lib/services';

export interface StudyNotesLabels {
  name: string;
  email: string;
  submit: string;
  sending: string;
  ok: string;
  download: string;
  handoff: string;
  notConfigured: string;
  error: string;
  nameMissing: string;
  emailInvalid: string;
  privacy: string;
  subscribe: string;
}

/** Name + email form for the free study notes. Goes through SubscribeService only. */
export function StudyNotesForm({ source, locale, labels }: { source: string; locale: 'en' | 'bn'; labels: StudyNotesLabels }) {
  const id = useId();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SubscribeResult | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = labels.nameMissing;
    if (!EMAIL_PATTERN.test(email.trim())) next.email = labels.emailInvalid;
    setErrors(next);
    if (next.name || next.email) return;
    setBusy(true);
    const service = await getSubscribeService();
    setResult(await service.subscribe({ name: name.trim(), email: email.trim(), source, locale }));
    setBusy(false);
  }

  if (result && result.status !== 'error') {
    const message = result.status === 'ok' ? labels.ok : result.status === 'handoff' ? labels.handoff : labels.notConfigured;
    return (
      <div role="status" className="rounded-[22px] border-4 border-plum bg-story-yellow p-5 font-ui text-lg font-semibold text-plum">
        <p>{message}</p>
        {result.status === 'ok' && result.downloadUrl && (
          <a href={result.downloadUrl} className="mt-3 inline-block underline decoration-2 underline-offset-4" download>
            {labels.download}
          </a>
        )}
        {result.status === 'not-configured' && (
          <a href={siteConfig.youtube.subscribeUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block underline decoration-2 underline-offset-4">
            {labels.subscribe} →
          </a>
        )}
      </div>
    );
  }

  const field =
    'min-h-12 w-full rounded-2xl border-[3px] border-plum bg-white px-4 py-2 font-body text-lg text-plum placeholder:text-plum/55 shadow-[0_3px_0_var(--purple)]';

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3 sm:grid-cols-[1fr_1.3fr_auto] sm:items-start">
      <div>
        <label htmlFor={`${id}-name`} className="sr-only">
          {labels.name}
        </label>
        <input
          id={`${id}-name`}
          name="name"
          autoComplete="given-name"
          placeholder={labels.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${id}-name-err` : undefined}
          className={field}
        />
        {errors.name && (
          <p id={`${id}-name-err`} className="mt-1 font-ui text-sm font-semibold text-plum">
            ⚠ {errors.name}
          </p>
        )}
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="sr-only">
          {labels.email}
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={labels.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${id}-email-err` : `${id}-privacy`}
          className={field}
        />
        {errors.email && (
          <p id={`${id}-email-err`} className="mt-1 font-ui text-sm font-semibold text-plum">
            ⚠ {errors.email}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={busy}
        className="min-h-12 rounded-full border-[3px] border-plum bg-story-yellow px-6 font-ui text-lg font-semibold text-plum shadow-[0_4px_0_var(--purple)] transition-transform hover:-translate-y-0.5 disabled:opacity-70"
      >
        {busy ? labels.sending : labels.submit}
      </button>
      {result?.status === 'error' && (
        <p role="alert" className="font-ui font-semibold text-plum sm:col-span-3">
          ⚠ {labels.error}
        </p>
      )}
      <p id={`${id}-privacy`} className="font-body text-sm text-plum/80 sm:col-span-3">
        {labels.privacy}
      </p>
    </form>
  );
}
