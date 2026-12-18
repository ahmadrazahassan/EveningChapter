import { TrustPage } from '@/components/content/TrustPage';
import { getBooks, getComparisons, getGuides, getPosts, getServices } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { siteName } from '@/site.config';

export const metadata = pageMeta({
  title: 'For affiliate partners and publishers',
  description: 'What this audiobook site covers, how links and disclosures work, and the promotion rules we follow. For affiliate managers and publishers.',
  path: '/partners',
});

export default async function PartnersPage() {
  const [services, books, guides, posts, comparisons] = await Promise.all([getServices(), getBooks(), getGuides(), getPosts(), getComparisons()]);
  return (
    <TrustPage
      slug="partners"
      title="For partners"
      intro={`What ${siteName} covers, how we link and the rules we hold ourselves to.`}
      extraVars={{
        serviceCount: String(services.length),
        bookCount: String(books.length),
        availableCount: String(books.filter((b) => b.availableOnAudiobooksCom).length),
        articleCount: String(guides.length + posts.length + comparisons.length),
      }}
    />
  );
}
