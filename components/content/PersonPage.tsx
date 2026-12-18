import Link from 'next/link';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { BookCard } from '@/components/content/Cards';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown } from '@/components/content/Markdown';
import { Breadcrumbs, Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getHeadlinePlan, getPeople, getServiceBySlug, type PersonWithBooks } from '@/lib/data';
import { breadcrumbLd, personLd } from '@/lib/jsonld';
import { personHref } from '@/lib/links';

const copy = {
  narrator: { index: 'Narrators', path: '/narrators', title: (n: string) => `Audiobooks narrated by ${n}`, others: 'More narrators' },
  author: { index: 'Authors', path: '/authors', title: (n: string) => `${n} on audio`, others: 'More authors' },
} as const;

/** Page for one narrator or author: what they have done, where to start and every title we have reviewed. */
export async function PersonPage({ person }: { person: PersonWithBooks }) {
  const c = copy[person.role];
  const [abc, others] = await Promise.all([getServiceBySlug('audiobooks-com'), getPeople(person.role)]);
  const plan = abc ? await getHeadlinePlan(abc.id) : null;
  const hours = Math.round(person.books.reduce((n, b) => n + (b.runtimeMinutes ?? 0), 0) / 60);
  const rated = person.books.filter((b) => b.listenerRating?.narration);
  const average = rated.length ? rated.reduce((n, b) => n + b.listenerRating!.narration!, 0) / rated.length : null;
  const facts: [string, string][] = [
    ['Reviewed here', `${person.books.length} audiobooks`],
    ['Listening time', `${hours} hours`],
    ...(average ? [['Average narration rating', `${average.toFixed(1)} out of 5 on Audible`] as [string, string]] : []),
  ];
  const start = person.books.find((b) => b.slug === person.startWith);
  return (
    <>
      <JsonLd data={[
        personLd(person),
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: c.index, path: c.path }, { name: person.name, path: personHref(person) }]),
      ]} />
      <TopSheet>
        <div className="mx-auto max-w-[760px] text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: c.index, href: c.path }, { label: person.name }]} />
          <h1 className="t-h1 mt-8">{c.title(person.name)}</h1>
          <p className="mx-auto mt-5 max-w-[52ch] text-[17px] text-muted md:text-lg">{person.headline}</p>
          <dl className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-4">
            {facts.map(([k, v]) => <div key={k}><dt className="t-micro text-muted">{k}</dt><dd className="mt-1 text-ink">{v}</dd></div>)}
          </dl>
        </div>
      </TopSheet>
      <Section tight>
        <div className="rounded-[32px] bg-white px-5 py-12 md:px-10 md:py-14">
          <Markdown>{person.introMd}</Markdown>
          {start && person.startWhy && (
            <div className="prose-site mt-10 rounded-[20px] bg-mint p-6 text-center">
              <h2 className="!mt-0 !text-[22px]">Start with <Link href={`/books/${start.slug}`}>{start.title}</Link></h2>
              <p className="!mt-3 text-ink-2">{person.startWhy}</p>
              {abc && start.availableOnAudiobooksCom && (
                <div className="!mt-5"><AffiliateButton service={abc} plan={plan} book={start.slug} placement="person_start" size="sm" label="Find it on Audiobooks.com" /></div>
              )}
            </div>
          )}
        </div>
      </Section>
      <Section labelledBy="person-books" tight>
        <SectionHeader id="person-books" title={`Every ${person.name} audiobook we have reviewed`} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{person.books.map((b) => <li key={b.id}><BookCard book={b} /></li>)}</ul>
      </Section>
      <Section labelledBy="person-others" tight>
        <h2 id="person-others" className="t-h3 mb-6 text-center">{c.others}</h2>
        <ul className="flex flex-wrap justify-center gap-2">
          {others.filter((p) => p.slug !== person.slug).map((p) => <li key={p.slug}><Link href={personHref(p)} className="chip chip-white">{p.name}</Link></li>)}
        </ul>
      </Section>
    </>
  );
}

/** Index of all narrators or authors that have a page. */
export function PeopleIndex({ people, role, title, intro }: { people: PersonWithBooks[]; role: 'narrator' | 'author'; title: string; intro: string }) {
  const c = copy[role];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: c.index, path: c.path }])} />
      <TopSheet>
        <SectionHeader as="h1" eyebrow={c.index} title={title} intro={intro} className="!mb-0" />
      </TopSheet>
      <Section tight>
        <ul className="mx-auto grid max-w-[1040px] gap-4 md:grid-cols-2">
          {people.map((p) => (
            <li key={p.slug} className="card card-lift relative p-6">
              <h2 className="text-[22px] font-semibold">
                <Link href={personHref(p)} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link>
              </h2>
              <p className="t-small mt-2 text-ink-2">{p.headline}</p>
              <p className="t-micro mt-4 text-muted">{p.books.length} reviews, including {p.books[0].title}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
