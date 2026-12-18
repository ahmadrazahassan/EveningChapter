import type { Metadata } from 'next';
import { MessagePage } from '@/components/content/MessagePage';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'You are subscribed', robots: { index: false } };

export default function ConfirmedPage() {
  return (
    <MessagePage title="You are in. Thank you." art={{ kind: 'round', color: 'green', headphones: true }}>
      <p>Your subscription is confirmed. Every email has a one click unsubscribe link at the bottom.</p>
      <div className="flex justify-center"><ButtonLink href="/guides" variant="primary">Read our guides</ButtonLink></div>
    </MessagePage>
  );
}
