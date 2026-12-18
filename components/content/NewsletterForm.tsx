'use client';

import { useActionState } from 'react';
import { WarningCircle } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { subscribe, type FormState } from '@/app/actions/newsletter';

export const CONSENT_TEXT =
  'We will email you a link to confirm. By subscribing you agree to our Privacy Policy.';

export function NewsletterForm() {
  const pathname = usePathname();
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, { ok: false });
  return (
    <form action={action} className="mx-auto mt-10 w-full max-w-[720px]" noValidate>
      <div className="flex flex-col items-stretch gap-6 md:flex-row md:items-end">
        <div className="field flex-1">
          <label htmlFor="nl-first" className="field-label">First name</label>
          <input id="nl-first" name="firstName" autoComplete="given-name" className="field-input" required maxLength={60} aria-invalid={Boolean(state.errors?.firstName)} aria-describedby={state.errors?.firstName ? 'nl-first-err' : undefined} />
          {state.errors?.firstName && <span id="nl-first-err" className="field-error"><WarningCircle size={16} aria-hidden />{state.errors.firstName}</span>}
        </div>
        <div className="field flex-[1.4]">
          <label htmlFor="nl-email" className="field-label">Email</label>
          <input id="nl-email" name="email" type="email" autoComplete="email" inputMode="email" className="field-input" required aria-invalid={Boolean(state.errors?.email)} aria-describedby={state.errors?.email ? 'nl-email-err' : undefined} />
          {state.errors?.email && <span id="nl-email-err" className="field-error"><WarningCircle size={16} aria-hidden />{state.errors.email}</span>}
        </div>
        {/* Honeypot: hidden from people, tempting to bots */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="nl-company">Company</label>
          <input id="nl-company" name="company" tabIndex={-1} autoComplete="off" />
        </div>
        <input type="hidden" name="sourcePath" value={pathname} />
        <button type="submit" className="btn btn-dark md:mb-0" disabled={pending}>
          {pending ? 'Sending' : 'Subscribe'}
        </button>
      </div>
      {state.message && !state.ok && (
        <p className="field-error mt-4 justify-center" role="alert"><WarningCircle size={16} aria-hidden />{state.message}</p>
      )}
      <p className="mt-5 text-center text-[13px] text-muted">
        We will email you a link to confirm. By subscribing you agree to our{' '}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy Policy</Link>.
      </p>
    </form>
  );
}
