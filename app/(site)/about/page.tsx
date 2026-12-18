import Image from 'next/image';
import { TrustPage } from '@/components/content/TrustPage';
import { Illustration } from '@/components/illustrations/Illustration';
import { isPlaceholder, site } from '@/site.config';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/content/JsonLd';
import { aboutLd } from '@/lib/jsonld';

export const metadata = pageMeta({
  title: 'About us',
  description: 'Who runs this independent audiobook review site, how we research and how the site makes money.',
  path: '/about',
});

export default function AboutPage() {
  const name = isPlaceholder(site.author.name) ? null : site.author.name;
  return (
    <>
    <JsonLd data={aboutLd()} />
    <TrustPage
      slug="about"
      title="About us"
      intro={name ? `An independent audiobook review site run by ${name}.` : "An independent audiobook review site."}
      aside={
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
      }
    />
    </>
  );
}
