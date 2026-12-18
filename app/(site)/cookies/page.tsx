import { TrustPage } from '@/components/content/TrustPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Cookies',
  description: 'Which cookies this audiobook review site uses, what they are for and how to turn them off in your browser.',
  path: '/cookies',
});

export default function CookiesPage() {
  return <TrustPage slug="cookies" title="Cookies" intro="Essential cookies only, so there is no banner." />;
}
