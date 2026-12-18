import { TrustPage } from '@/components/content/TrustPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Editorial policy',
  description: 'How we decide what to publish, how we fix mistakes and how we use AI tools.',
  path: '/editorial-policy',
});

export default function EditorialPolicyPage() {
  return <TrustPage slug="editorial-policy" title="Editorial policy" intro="How we decide what to publish, how we fix mistakes and how we use AI tools." />;
}
