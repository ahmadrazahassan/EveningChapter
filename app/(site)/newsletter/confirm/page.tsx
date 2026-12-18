import type { Metadata } from 'next';
import { Suspense } from 'react';
import { confirmSubscription } from '@/app/actions/newsletter';
import { MessagePage } from '@/components/content/MessagePage';

export const metadata: Metadata = { title: 'Confirm your subscription', robots: { index: false, follow: false } };

/** A GET never confirms anything: mail scanners open links. The button POSTs instead. */
export default function ConfirmPage({ searchParams }: PageProps<'/newsletter/confirm'>) {
  return (
    <MessagePage title="One last step">
      <Suspense fallback={<p>Loading</p>}>
        {searchParams.then((sp) => {
          const token = typeof sp.token === 'string' ? sp.token : '';
          const error = typeof sp.error === 'string' ? sp.error : '';
          if (error) {
            return <p>That link has expired or was already used. Subscribe again at the bottom of this page and we will send a fresh one.</p>;
          }
          if (!token) return <p>This page needs the link from your confirmation email.</p>;
          return (
            <form action={confirmSubscription} className="space-y-6">
              <p>Press the button to confirm that you want our newsletter.</p>
              <input type="hidden" name="token" value={token} />
              <button type="submit" className="btn btn-primary btn-lg">Yes, subscribe me</button>
            </form>
          );
        })}
      </Suspense>
    </MessagePage>
  );
}
