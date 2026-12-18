import { ArticleCard } from '@/components/content/ArticleCard';
import { JsonLd } from '@/components/content/JsonLd';
import { Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getPosts } from '@/lib/data';
import { blogLd, breadcrumbLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'The audiobook blog',
  description: 'Series in listening order, award winners, new releases and our own research into what makes an audiobook worth finishing.',
  path: '/blog',
});

/** The order in which the groups appear. Anything else follows in the order it is found. */
const groups = ['News', 'Our research', 'Series in order', 'Listening'];

export default async function BlogIndex() {
  const posts = await getPosts();
  const names = [...groups.filter((g) => posts.some((p) => p.category === g)), ...new Set(posts.map((p) => p.category).filter((c) => !groups.includes(c)))];
  return (
    <>
      <JsonLd data={[blogLd(posts), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])]} />
      <TopSheet>
        <SectionHeader
          as="h1"
          eyebrow="Blog"
          title="The audiobook blog"
          intro="What is new, what to hear first in a long series, and what thousands of listener reviews have taught us."
          className="!mb-0"
        />
        <nav aria-label="Blog topics" className="mt-8 flex flex-wrap justify-center gap-2">
          {names.map((n) => <a key={n} href={`#${slug(n)}`} className="chip chip-white">{n}</a>)}
        </nav>
      </TopSheet>
      {names.map((n) => (
        <Section key={n} labelledBy={slug(n)} tight>
          <h2 id={slug(n)} className="t-h2 mb-10 scroll-mt-24 text-center">{n}</h2>
          <ul className="flex flex-wrap justify-center gap-5">
            {posts.filter((p) => p.category === n).map((p) => <li key={p.id} className="w-full md:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]"><ArticleCard guide={p} /></li>)}
          </ul>
        </Section>
      ))}
    </>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-');
