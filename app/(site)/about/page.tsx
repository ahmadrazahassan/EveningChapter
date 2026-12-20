import Image from 'next/image';
import { TrustPage } from '@/components/content/TrustPage';
import { Illustration } from '@/components/illustrations/Illustration';
import { getBooks, getComparisons, getGuides, getPosts, getServices } from '@/lib/data';
import { isPlaceholder, site } from '@/site.config';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/content/JsonLd';
import { aboutLd } from '@/lib/jsonld';

export const metadata = pageMeta({
  title: 'About us',
  description: 'Why we built this audiobook review site after four years of listening, who runs it, how we research and how the site makes money.',
  path: '/about',
});

export default async function AboutPage() {
  const name = isPlaceholder(site.author.name) ? null : site.author.name;
  const [services, books, guides, posts, comparisons] = await Promise.all([getServices(), getBooks(), getGuides(), getPosts(), getComparisons()]);
  const counts = {
    serviceCount: String(services.length),
    bookCount: String(books.length),
    articleCount: String(guides.length + posts.length + comparisons.length),
  };
  const stats: [string, string][] = [
    ['Years of listening', '4'],
    ['App reviews', counts.serviceCount],
    ['Audiobook reviews', counts.bookCount],
    ['Guides and lists', counts.articleCount],
  ];
  return (
    <>
    <JsonLd data={aboutLd()} />
    <TrustPage
      slug="about"
      title="About us"
      intro="We have loved audiobooks for four years, so we built a place that helps other listeners choose well."
      extraVars={counts}
      aside={
        <div className="space-y-5">
          <div className={site.author.photo ? 'grid items-center gap-6 md:grid-cols-[220px_1fr]' : ''}>
            {site.author.photo && (
              <div className="mx-auto aspect-square w-[220px] overflow-hidden rounded-[24px]">
                <Image src={site.author.photo} alt={name ? `Photo of ${name}` : 'Photo of the editor'} width={440} height={440} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="flex aspect-[3/2] items-end justify-center overflow-hidden rounded-[24px] bg-sand">
              <Illustration src="/images/about-desk.png" width={1536} height={1024} className="h-[90%] w-auto" sizes="(min-width: 768px) 500px, 90vw" fallback={{ kind: 'round', color: 'green', book: true, size: 170 }} />
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse rounded-[20px] bg-white p-5 text-center">
                <dt className="t-micro mt-2 text-muted">{label}</dt>
                <dd className="font-display text-[32px] font-semibold leading-none text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      }
    />
    </>
  );
}
