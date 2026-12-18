import type { Metadata } from 'next';
import { MessagePage } from '@/components/content/MessagePage';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Check your email', robots: { index: false } };

export default function CheckEmailPage() {
  return (
    <MessagePage title="Check your email">
      <p>We sent you a link to confirm your subscription. It expires in 48 hours. If you do not see it, look in your spam or promotions folder.</p>
      <div className="flex justify-center"><ButtonLink href="/books" variant="light">Browse book reviews while you wait</ButtonLink></div>
    </MessagePage>
  );
}
