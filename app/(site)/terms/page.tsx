import { TrustPage } from '@/components/content/TrustPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Terms of use',
  description: 'The terms for using this audiobook review site: what our reviews are, how prices and links work and what we are responsible for.',
  path: '/terms',
});

export default function TermsPage() {
  return <TrustPage slug="terms" title="Terms of use" intro="The rules for using this site." />;
}
