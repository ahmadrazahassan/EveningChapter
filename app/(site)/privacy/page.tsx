import { TrustPage } from '@/components/content/TrustPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Privacy policy',
  description: 'What we collect, why we keep it and how to ask us to delete it.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return <TrustPage slug="privacy" title="Privacy policy" intro="What we collect, why we keep it and how to ask us to delete it." />;
}
