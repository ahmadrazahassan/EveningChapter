import type { Metadata } from 'next';
import { Suspense } from 'react';
import { unsubscribeAction } from '@/app/actions/newsletter';
import { MessagePage } from '@/components/content/MessagePage';

export const metadata: Metadata = { title: 'Unsubscribe', robots: { index: false, follow: false } };

export default function UnsubscribePage({ searchParams }: PageProps<'/newsletter/unsubscribe'>) {
  return (
    <MessagePage title="Unsubscribe" art={{ kind: 'cloud', color: 'lilac' }}>
      <Suspense fallback={<p>Loading</p>}>
        {searchParams.then((sp) => {
          const t = typeof sp.t === 'string' ? sp.t : '';
          if (sp.error || !t) return <p>This unsubscribe link is not valid. Use the link at the bottom of any of our emails, or contact us and we will remove you by hand.</p>;
          return (
            <form action={unsubscribeAction} className="space-y-6">
              <p>Press the button and we will stop emailing you straight away.</p>
              <input type="hidden" name="t" value={t} />
              <button type="submit" className="btn btn-dark btn-lg">Unsubscribe me</button>
            </form>
          );
        })}
      </Suspense>
    </MessagePage>
  );
}
