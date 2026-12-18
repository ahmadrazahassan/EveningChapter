import Link from 'next/link';
import { JsonLd } from '@/components/content/JsonLd';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getBooks } from '@/lib/data';
import { formatRuntime, listJoin, narratorLine } from '@/lib/format';
import { bookListLd, breadcrumbLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Every audiobook review, A to Z',
  description: 'All our audiobook reviews on one page, with the author, the narrator, the length and the listener average for each.',
  path: '/books/a-to-z',
});

const sortTitle = (t: string) => t.replace(/^(the|a|an) /i, '').toLowerCase();

export default async function BooksAtoZ() {
  const books = (await getBooks()).sort((a, b) => sortTitle(a.title).localeCompare(sortTitle(b.title)));
  return (
    <>
      <JsonLd data={[bookListLd('Every audiobook review, A to Z', books), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Books', path: '/books' }, { name: 'A to Z', path: '/books/a-to-z' }])]} />
      <TopSheet>
        <div className="mx-auto max-w-[760px] text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Books', href: '/books' }, { label: 'A to Z' }]} />
          <h1 className="t-h1 mt-8">Every audiobook review, A to Z</h1>
          <p className="mx-auto mt-5 max-w-[48ch] text-[17px] text-muted md:text-lg">{books.length} audiobooks with their narrators, lengths and listener averages.</p>
        </div>
      </TopSheet>
      <Section tight>
        <div className="overflow-x-auto rounded-[24px] bg-white p-2 md:p-4">
          <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
            <caption className="sr-only">All reviewed audiobooks in alphabetical order</caption>
            <thead>
              <tr className="border-b border-line">
                {['Title', 'Author', 'Read by', 'Length', 'Listeners'].map((h) => <th key={h} scope="col" className="t-micro px-4 py-3 text-muted">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id} className="border-b border-line-soft last:border-0">
                  <th scope="row" className="px-4 py-3 font-medium text-ink"><Link href={`/books/${b.slug}`} className="link">{b.title}</Link></th>
                  <td className="px-4 py-3">{listJoin(b.authors)}</td>
                  <td className="px-4 py-3">{narratorLine(b.narrators)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{b.runtimeMinutes ? formatRuntime(b.runtimeMinutes) : ''}</td>
                  <td className="px-4 py-3">{b.listenerRating ? b.listenerRating.average.toFixed(1) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
