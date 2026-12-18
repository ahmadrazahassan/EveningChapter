'use client';

import { useActionState } from 'react';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { sendContact, type ContactState } from '@/app/actions/contact';

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { ok: false });
  if (state.ok) {
    return (
      <div className="rounded-[24px] bg-mint p-8 text-center" role="status">
        <CheckCircle size={36} className="mx-auto text-ink" aria-hidden />
        <p className="mt-3 font-display text-2xl font-semibold text-ink">Thanks, your message is in.</p>
        <p className="mt-2 text-ink-2">We read every message and reply by email.</p>
      </div>
    );
  }
  const err = (k: keyof NonNullable<ContactState['errors']>) =>
    state.errors?.[k] && <span id={`c-${k}-err`} className="field-error"><WarningCircle size={16} aria-hidden />{state.errors[k]}</span>;
  return (
    <form action={action} className="space-y-7" noValidate>
      <div className="grid gap-7 md:grid-cols-2">
        <div className="field">
          <label htmlFor="c-name" className="field-label">Name</label>
          <input id="c-name" name="name" autoComplete="name" className="field-input" required aria-invalid={Boolean(state.errors?.name)} aria-describedby={state.errors?.name ? 'c-name-err' : undefined} />
          {err('name')}
        </div>
        <div className="field">
          <label htmlFor="c-email" className="field-label">Email</label>
          <input id="c-email" name="email" type="email" autoComplete="email" className="field-input" required aria-invalid={Boolean(state.errors?.email)} aria-describedby={state.errors?.email ? 'c-email-err' : undefined} />
          {err('email')}
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-topic" className="field-label">Topic</label>
        <select id="c-topic" name="topic" className="field-input" defaultValue="question">
          <option value="correction">A correction</option>
          <option value="question">A question</option>
          <option value="partnership">Partnerships</option>
          <option value="other">Something else</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="c-message" className="field-label">Message</label>
        <textarea id="c-message" name="message" className="field-input" required maxLength={5000} aria-invalid={Boolean(state.errors?.message)} aria-describedby={state.errors?.message ? 'c-message-err' : undefined} />
        {err('message')}
      </div>
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state.message && <p className="field-error" role="alert"><WarningCircle size={16} aria-hidden />{state.message}</p>}
      <div className="flex flex-col items-start gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? 'Sending' : 'Send message'}</button>
        <p className="text-[13px] text-muted">We use your details only to reply. See our <a href="/privacy" className="underline underline-offset-2">Privacy Policy</a>.</p>
      </div>
    </form>
  );
}
