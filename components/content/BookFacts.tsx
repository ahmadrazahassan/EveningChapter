import { formatDate, formatMoney, formatRuntime, listJoin, narratorLine } from '@/lib/format';
import type { Book, PlanView } from '@/lib/schemas';

/*
 * Store ratings are not shown anywhere on this site. Amazon's Associates policy forbids
 * displaying or using its customers' reviews and star ratings, and Audible is an Amazon store.
 * The numbers stay in books.json only as research notes.
 */

/** Practical numbers worked out from the runtime and the dated credit price. Nothing here is an opinion. */
export function ListeningMath({ book, plan, creditAt }: { book: Book; plan: PlanView | null; creditAt: string | null }) {
  const min = book.runtimeMinutes;
  if (!min) return null;
  const perHour = plan?.displayPriceCents && creditAt ? plan.displayPriceCents / (min / 60) : null;
  const commutes = Math.round(min / 30);
  const tiles: [string, string, string][] = [
    ['Listening time', formatRuntime(min), `about ${commutes} half hour commutes`],
    ['At 1.25x speed', formatRuntime(Math.round(min / 1.25)), `${formatRuntime(min - Math.round(min / 1.25))} saved`],
  ];
  if (perHour && plan?.displayPriceCents) {
    tiles.push(['Cost with one credit', `${formatMoney(Math.round(perHour))} an hour`, `one ${formatMoney(plan.displayPriceCents)} credit at ${creditAt}`]);
  }
  if (book.audioReleaseDate) tiles.push(['Audio release', formatDate(book.audioReleaseDate), book.audioPublisher ?? '']);
  return (
    <dl className="mx-auto mt-5 grid max-w-[1040px] grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
      {tiles.map(([k, v, note]) => (
        <div key={k} className="rounded-[24px] bg-white p-5 md:p-6">
          <dt className="t-micro text-muted">{k}</dt>
          <dd className="mt-2 font-display text-[20px] font-semibold leading-tight text-ink md:text-[22px]">{v}</dd>
          {note && <dd className="t-small mt-1 text-muted">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** The questions people type about an audiobook, answered from checked catalog facts. */
export function QuickAnswers({ book, contentNotes }: { book: Book; contentNotes: string[] }) {
  const t = book.title;
  // Never "the The Calamity Club audiobook".
  const the = /^(the|a|an) /i.test(t) ? t : `the ${t}`;
  const qa: [string, string][] = [[`Who narrates ${the} audiobook?`, `${narratorLine(book.narrators, { short: false })}${book.narrators.length > 1 ? ' share the reading.' : book.narrators[0] === 'Full cast' ? ' performs it.' : ' reads it.'}`]];
  if (book.runtimeMinutes) qa.push([`How long is ${the} audiobook?`, `${formatRuntime(book.runtimeMinutes)} at normal speed, or ${formatRuntime(Math.round(book.runtimeMinutes / 1.25))} at 1.25x.`]);
  if (book.seriesName) qa.push([`Is ${t} part of a series?`, `Yes. It belongs to ${book.seriesName}${book.seriesNumber ? `, where it is book ${book.seriesNumber}` : ''}.`]);
  if (book.audiobooksComCheckedAt) {
    qa.push([`Can you get ${t} on Audiobooks.com?`, book.availableOnAudiobooksCom
      ? `Yes. The United States edition was for sale there when we checked on ${formatDate(book.audiobooksComCheckedAt)}, so you can use a credit on it.`
      : book.availabilityNote ?? `Not when we checked on ${formatDate(book.audiobooksComCheckedAt)}.`]);
  }
  if (contentNotes.length) qa.push([`Is there anything upsetting in ${t}?`, `Expect ${listJoin(contentNotes)}.`]);
  return (
    <section aria-labelledby="quick-answers" className="prose-site mt-12 border-t border-line-soft pt-8">
      <h2 id="quick-answers" className="!mt-0">Quick answers</h2>
      <dl className="!mt-5 space-y-5">
        {qa.map(([q, a]) => <div key={q} className="!mt-0"><dt className="font-semibold text-ink">{q}</dt><dd className="mt-1">{a.charAt(0).toUpperCase() + a.slice(1)}</dd></div>)}
      </dl>
    </section>
  );
}
