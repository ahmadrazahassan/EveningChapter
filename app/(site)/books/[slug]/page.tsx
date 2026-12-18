import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { AudibleButton, AudibleNote } from '@/components/content/AudibleCta';
import { BookCard, genreLabel } from '@/components/content/Cards';
import { ListenerRating, ListeningMath, QuickAnswers } from '@/components/content/BookFacts';
import { ArticleCard } from '@/components/content/ArticleCard';
import { CoverTile, pastelForBook } from '@/components/content/Cover';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown } from '@/components/content/Markdown';
import { Byline, NotesBox } from '@/components/content/ReviewParts';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { Score } from '@/components/ui/Score';
import { getBookBySlug, getBooks, getHeadlinePlan, getMentions, getPeople, getServiceBySlug } from '@/lib/data';
import { personHref } from '@/lib/links';
import { previewMode } from '@/lib/env';
import { formatDate, formatRuntime, listJoin, narratorLine } from '@/lib/format';
import { bookReviewLd, breadcrumbLd } from '@/lib/jsonld';
import { withPlaceholder } from '@/lib/static-params';
import { bookMetaDescription, bookMetaTitle, pageMeta } from '@/lib/seo';

export async function generateStaticParams() {
  return withPlaceholder((await getBooks()).map((b) => ({ slug: b.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/books/[slug]'>): Promise<Metadata> {
  const b = await getBookBySlug((await params).slug);
  if (!b) return {};
  return pageMeta({
    title: bookMetaTitle(b), description: bookMetaDescription(b), path: `/books/${b.slug}`, type: 'article', image: null,
    published: b.review?.publishedAt, modified: b.review?.updatedAt, index: b.review?.status !== 'draft',
  });
}

export default async function BookReviewPage({ params }: PageProps<'/books/[slug]'>) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book || !book.review) notFound();
  const review = book.review;
  const [abc, all, people, mentions] = await Promise.all([getServiceBySlug('audiobooks-com'), getBooks(), getPeople(), getMentions(book.slug)]);
  const linked = people.filter((p) => (p.role === 'narrator' ? book.narrators : book.authors).includes(p.name));
  const bookByTitle = new Map(all.map((b) => [b.title, b.slug]));
  const abcPlan = abc ? await getHeadlinePlan(abc.id) : null;
  const similar = all.filter((b) => b.id !== book.id && b.genres.some((g) => book.genres.includes(g))).slice(0, 3);
  // The Audiobooks.com call to action only appears for books a person has verified there.
  const canPromote = abc && book.availableOnAudiobooksCom;

  const facts = [
    book.runtimeMinutes && ['Length', formatRuntime(book.runtimeMinutes)],
    book.audioPublisher && ['Audio publisher', book.audioPublisher],
    book.releaseYear && ['First published', String(book.releaseYear)],
    book.seriesName && ['Series', `${book.seriesName}${book.seriesNumber ? `, book ${book.seriesNumber}` : ''}`],
  ].filter(Boolean) as [string, string][];
  const parts: [string, number][] = [];
  for (const [k, v] of [['Story', review.scoreStory], ['Narration', review.scoreNarration], ['Production', review.scoreProduction]] as const) {
    if (v != null) parts.push([k, v]);
  }

  return (
    <>
      <JsonLd data={[bookReviewLd(book), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Books', path: '/books' }, { name: book.title, path: `/books/${book.slug}` }])]} />
      <TopSheet>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Books', href: '/books' }, { label: book.title }]} />
        <div className="mx-auto mt-10 grid max-w-[1040px] items-center gap-10 md:grid-cols-[minmax(0,420px)_1fr] md:gap-14">
          <CoverTile book={book} pastel={pastelForBook(book)} size="lg" priority />
          <div className="text-center md:text-left">
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              {review.status === 'draft' && <span className="chip chip-filled">Draft preview</span>}
              {previewMode && !book.audiobooksComCheckedAt && <span className="chip chip-filled">Not yet checked on Audiobooks.com</span>}
              {book.genres.map((g) => <Link key={g} href={`/genres/${g}`} className="chip">{genreLabel(g)}</Link>)}
            </div>
            <h1 className="t-h1 mt-5">{book.title}</h1>
            {book.subtitle && <p className="mt-2 font-display text-xl text-ink-2">{book.subtitle}</p>}
            <p className="mt-5 text-[17px] text-ink">by {listJoin(book.authors)}</p>
            <p className="text-muted">Narrated by {narratorLine(book.narrators, { short: false })}</p>
            {facts.length > 0 && (
              <dl className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 md:justify-start">
                {facts.map(([k, v]) => <div key={k}><dt className="t-micro text-muted">{k}</dt><dd className="mt-0.5 text-ink">{v}</dd></div>)}
              </dl>
            )}
            <div className="mt-7 flex flex-col items-center gap-4 md:items-start">
              {review.overallScore != null && <Score value={review.overallScore} size="md" />}
              {parts.length > 1 && (
                <dl className="flex gap-6 text-sm">
                  {parts.map(([k, v]) => (
                    <div key={k}><dt className="t-micro text-muted">{k}</dt><dd className="font-display text-lg font-semibold text-ink">{v.toFixed(1)}</dd></div>
                  ))}
                </dl>
              )}
              {parts.length === 1 && <p className="t-small -mt-1 text-muted">Our rating of the book itself, out of 5</p>}
              <ListenerRating book={book} />
            </div>
            {linked.length > 0 && (
              <p className="t-small mt-5 text-ink-2">
                More from{' '}
                {linked.map((p, i) => <span key={p.slug + p.role}>{i > 0 && (i === linked.length - 1 ? ' and ' : ', ')}<Link href={personHref(p)} className="link">{p.name}</Link></span>)}
              </p>
            )}
            <div className="mt-6 flex justify-center md:justify-start"><Byline updated={review.updatedAt} /></div>
          </div>
        </div>
      </TopSheet>

      <Section tight>
        <div className="mx-auto grid max-w-[1040px] gap-5 md:grid-cols-[1.3fr_1fr]">
          <div className="rounded-[24px] bg-white p-7 md:p-9">
            <p className="t-micro text-muted">The short version</p>
            <p className="mt-4 text-[19px] leading-relaxed text-ink">{review.verdict}</p>
            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              {review.bestFor && <div><dt className="t-micro text-muted">Listen if</dt><dd className="mt-1 text-ink">{review.bestFor}</dd></div>}
              {review.skipIf && <div><dt className="t-micro text-muted">Skip if</dt><dd className="mt-1 text-ink">{review.skipIf}</dd></div>}
              {review.listenIfYouLiked.length > 0 && <div className="sm:col-span-2"><dt className="t-micro text-muted">Listen if you liked</dt><dd className="mt-1 text-ink">{review.listenIfYouLiked.map((t, i) => <span key={t}>{i > 0 && (i === review.listenIfYouLiked.length - 1 ? ' and ' : ', ')}{bookByTitle.has(t) ? <Link href={`/books/${bookByTitle.get(t)}`} className="link">{t}</Link> : t}</span>)}</dd></div>}
            </dl>
          </div>
          <aside className="flex flex-col justify-center rounded-[24px] bg-mint p-7 text-center md:p-9">
            <h2 className="text-[22px] font-semibold">Where to listen</h2>
            {canPromote ? (
              <div className="mt-5">
                <AffiliateButton
                  service={abc}
                  plan={abcPlan}
                  book={book.slug}
                  placement="book_cta"
                  label={abc.freeTrialDays ? 'Listen with a free trial on Audiobooks.com' : 'Find it on Audiobooks.com'}
                />
              </div>
            ) : (
              <p className="mt-4 text-ink-2">
                {book.availabilityNote
                  ? book.availabilityNote
                  : book.audiobooksComCheckedAt
                  ? `This audiobook was not in the Audiobooks.com catalog when we checked on ${formatDate(book.audiobooksComCheckedAt)}. It may be an exclusive elsewhere.`
                  : 'We have not yet confirmed which services carry this edition. We only link to a store after checking the catalog ourselves.'}
              </p>
            )}
            <div className="mt-5 flex flex-col items-center">
              <AudibleButton placement="book_audible" variant={canPromote ? 'light' : 'primary'} />
              <AudibleNote className="mt-2 text-ink-2" />
            </div>
            <p className="mt-5 text-sm text-ink-2">Free option: check your library in <Link href="/reviews/libby" className="link">Libby</Link>.</p>
          </aside>
        </div>
        <ListeningMath book={book} plan={abcPlan} creditAt={canPromote ? abc.name : null} />
      </Section>

      <Section sheet tight>
        <article>
          <Markdown>{review.bodyMd}</Markdown>
          {review.contentNotes.length > 0 && (
            <div className="prose-site mt-10 rounded-[20px] bg-sand p-6">
              <h2 className="!mt-0 font-display text-lg font-semibold text-ink">Content notes</h2>
              <p className="!mt-2 text-ink-2">{listJoin(review.contentNotes)}.</p>
            </div>
          )}
          {review.bestSpeed && <p className="prose-site mt-6"><strong>Best playback speed for us:</strong> {review.bestSpeed}x</p>}
          {review.spoilersMd && (
            <details className="prose-site mt-10 rounded-[20px] border border-line p-5">
              <summary className="cursor-pointer font-display text-lg font-semibold text-ink">Spoilers</summary>
              <Markdown className="mt-4">{review.spoilersMd}</Markdown>
            </details>
          )}
          <div className="mx-auto mt-12 max-w-[680px]">
            <NotesBox title="Our listening notes" notes={review.listeningNotes} updated={review.updatedAt} />
          </div>
          <QuickAnswers book={book} contentNotes={review.contentNotes} />
          <p className="t-small mx-auto mt-8 max-w-[680px] text-muted">
            {book.coverCredit ?? 'Cover via Open Library'}. Facts checked {formatDate(review.updatedAt)} against{' '}
            {book.factSourceUrls.map((u, i) => (
              <span key={u}>{i > 0 && ', '}<a href={u} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-ink">{new URL(u).hostname.replace('www.', '')}</a></span>
            ))}.
          </p>
        </article>
      </Section>

      {mentions.length > 0 && (
        <Section labelledBy="mentions-title" tight>
          <h2 id="mentions-title" className="t-h3 mb-8 text-center">Where else we talk about {book.title}</h2>
          <ul className="mx-auto flex max-w-[1040px] flex-wrap justify-center gap-5">{mentions.slice(0, 3).map((g) => <li key={g.id} className="w-full md:w-[calc((100%-40px)/3)]"><ArticleCard guide={g} /></li>)}</ul>
        </Section>
      )}
      {similar.length > 0 && (
        <Section labelledBy="similar-title">
          <h2 id="similar-title" className="t-h2 mb-10 text-center">Similar listens</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((b) => <li key={b.id}><BookCard book={b} /></li>)}</ul>
        </Section>
      )}
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
