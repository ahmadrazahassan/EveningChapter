import type { Metadata } from 'next';
import { MessagePage } from '@/components/content/MessagePage';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Unsubscribed', robots: { index: false } };

export default function UnsubscribedPage() {
  return (
    <MessagePage title="You are unsubscribed" art={{ kind: 'cloud', color: 'lilac' }}>
      <p>We will not email you again. If this was a mistake, you can subscribe again at the bottom of any page.</p>
      <div className="flex justify-center"><ButtonLink href="/" variant="light">Back to the home page</ButtonLink></div>
    </MessagePage>
  );
}
