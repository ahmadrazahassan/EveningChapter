import { TrustPage } from '@/components/content/TrustPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Affiliate disclosure',
  description: 'How this audiobook site earns money, which links pay us a commission and what that never changes about our reviews and scores.',
  path: '/affiliate-disclosure',
});

export default function AffiliateDisclosurePage() {
  return <TrustPage slug="affiliate-disclosure" title="Affiliate disclosure" intro="How this site makes money, in plain English." />;
}
