/**
 * The only way pages get content: JSON and Markdown in content/seed, validated at build.
 * Returns published content only, unless preview mode is on (development, or
 * SHOW_DRAFTS=true), where drafts appear with a visible label.
 */
import { cacheLife, cacheTag } from 'next/cache';
import { previewMode } from '../env';
import { overallBookScore, overallServiceScore } from '../score';
import type {
  BookWithReview, Comparison, Faq, GenreWithCount, Guide, ListenStyle, Person, PlanView, Service,
} from '../schemas';
import { readingMinutes, reviewPublishable, servicePublishable, toPlanView } from './rules';
import type { ContentBundle } from './source';

async function bundle(): Promise<ContentBundle> {
  'use cache';
  cacheLife('hours');
  cacheTag('content');
  const { loadSeedBundle } = await import('./seed');
  return loadSeedBundle();
}

/* ---------- Services ---------- */

function visibleServices(b: ContentBundle): Service[] {
  return b.services
    .filter((s) => previewMode || servicePublishable(s))
    .map((s) => ({ ...s, overallScore: overallServiceScore(s.scores) }))
    .sort((a, b2) => a.sortOrder - b2.sortOrder);
}

export async function getServices(): Promise<Service[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'services');
  return visibleServices(await bundle());
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}

export async function getPlansForService(serviceId: string): Promise<PlanView[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'plans');
  const now = Date.now();
  return (await bundle()).plans
    .filter((p) => p.serviceId === serviceId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => toPlanView(p, now));
}

/** The plan shown on cards and tables: the first monthly plan for the site's region. */
export async function getHeadlinePlan(serviceId: string): Promise<PlanView | null> {
  const plans = await getPlansForService(serviceId);
  return plans.find((p) => p.billingPeriod === 'month') ?? plans[0] ?? null;
}

/* ---------- Books ---------- */

function visibleBooks(b: ContentBundle): BookWithReview[] {
  return b.books
    .map((book) => {
      const r = b.reviews.find((rev) => rev.bookId === book.id) ?? null;
      const review = r
        ? { ...r, overallScore: overallBookScore(r.scoreStory, r.scoreNarration, r.scoreProduction) }
        : null;
      return { ...book, review };
    })
    .filter((book) => book.review && (previewMode || reviewPublishable(book.review)));
}

type BookSort = 'newest' | 'score' | 'shortest';

/** When the book came out. A new recording of an old book keeps the year the book first appeared. */
export function releaseKey(b: Pick<BookWithReview, 'audioReleaseDate' | 'releaseYear'>): string {
  const audioYear = b.audioReleaseDate ? Number(b.audioReleaseDate.slice(0, 4)) : null;
  if (b.releaseYear && (!audioYear || audioYear - b.releaseYear > 2)) return `${b.releaseYear}-01-01`;
  return b.audioReleaseDate ?? '0000-01-01';
}

export async function getBooks(
  opts: { genre?: string; year?: number; limit?: number; featured?: boolean; sort?: BookSort } = {},
): Promise<BookWithReview[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'books', 'reviews');
  let books = visibleBooks(await bundle());
  if (opts.genre) books = books.filter((b) => b.genres.includes(opts.genre!));
  if (opts.featured) books = books.filter((b) => b.review?.featured);
  if (opts.year) books = books.filter((b) => releaseKey(b).startsWith(String(opts.year)));
  const sort = opts.sort ?? 'newest';
  books.sort((a, b) => {
    if (sort === 'score') {
      // Listener averages, the one number every book shares. More ratings break a tie.
      return (b.listenerRating?.average ?? -1) - (a.listenerRating?.average ?? -1) || (b.listenerRating?.count ?? 0) - (a.listenerRating?.count ?? 0);
    }
    if (sort === 'shortest') return (a.runtimeMinutes ?? 1e9) - (b.runtimeMinutes ?? 1e9);
    return releaseKey(b).localeCompare(releaseKey(a));
  });
  return opts.limit ? books.slice(0, opts.limit) : books;
}

export async function getBookBySlug(slug: string): Promise<BookWithReview | null> {
  return (await getBooks()).find((b) => b.slug === slug) ?? null;
}

export async function getBookReview(bookId: string) {
  return (await getBooks()).find((b) => b.id === bookId)?.review ?? null;
}

/**
 * The shelves on the home page. Only books for sale on Audiobooks.com, no explicit titles,
 * and no book twice.
 */
export async function getHomeShelves() {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'books', 'reviews');
  const pool = (await getBooks()).filter((b) => b.availableOnAudiobooksCom && !b.review?.mature);
  const used = new Set<string>();
  const take = (list: BookWithReview[], n: number) => {
    const out: BookWithReview[] = [];
    for (const b of list) {
      if (out.length === n) break;
      if (used.has(b.id)) continue;
      used.add(b.id);
      out.push(b);
    }
    return out;
  };
  const rating = (b: BookWithReview) => b.listenerRating?.average ?? 0;
  const byRating = [...pool].sort((a, b) => rating(b) - rating(a) || (b.listenerRating?.count ?? 0) - (a.listenerRating?.count ?? 0));
  // This year's strongest titles first, then everything else that is new.
  const fresh = take([...pool.filter((b) => b.review?.featured), ...pool], 18);
  const selfRead = byRating.filter((b) => b.authors.includes(b.narrators[0]));
  return {
    fresh,
    byAuthor: take(selfRead, 6),
    short: take(byRating.filter((b) => (b.runtimeMinutes ?? 1e9) < 480), 6),
    loved: take(byRating, 6),
  };
}

/* ---------- Genres ---------- */

export async function getGenres(opts: { withCounts?: boolean } = {}): Promise<GenreWithCount[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'genres');
  const b = await bundle();
  const books = visibleBooks(b);
  const genres = b.genres
    .map((g) => ({ ...g, count: books.filter((book) => book.genres.includes(g.slug)).length }))
    .sort((a, c) => a.sortOrder - c.sortOrder);
  return opts.withCounts ? genres.filter((g) => g.count > 0) : genres;
}

export async function getGenreBySlug(slug: string) {
  return (await getGenres()).find((g) => g.slug === slug) ?? null;
}

/* ---------- Guides, lists and blog posts ---------- */

async function getArticles(): Promise<Guide[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'articles');
  return (await bundle()).guides
    .filter((g) => previewMode || g.status === 'published')
    .map((g) => ({ ...g, readingMinutes: g.readingMinutes ?? readingMinutes(g.bodyMd) }))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Guides and lists. Blog posts have their own function. */
export async function getGuides(opts: { kind?: 'guide' | 'list'; limit?: number } = {}): Promise<Guide[]> {
  const guides = (await getArticles()).filter((g) => (opts.kind ? g.kind === opts.kind : g.kind !== 'post'));
  return opts.limit ? guides.slice(0, opts.limit) : guides;
}

/** Blog posts, newest first. */
export async function getPosts(opts: { limit?: number } = {}): Promise<Guide[]> {
  const posts = (await getArticles())
    .filter((g) => g.kind === 'post')
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') || a.sortOrder - b.sortOrder);
  return opts.limit ? posts.slice(0, opts.limit) : posts;
}

/** Guides, lists and posts that talk about a book, for links back from its review. */
export async function getMentions(bookSlug: string): Promise<Guide[]> {
  return (await getArticles()).filter((g) => g.bookSlugs.includes(bookSlug) || g.listItems.some((i) => i.bookSlug === bookSlug));
}

export async function getGuideBySlug(slug: string): Promise<Guide | null> {
  return (await getArticles()).find((g) => g.slug === slug) ?? null;
}

/* ---------- Narrators and authors ---------- */

export type PersonWithBooks = Person & { books: BookWithReview[] };

export async function getPeople(role?: Person['role']): Promise<PersonWithBooks[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'people', 'books');
  const b = await bundle();
  const books = await getBooks();
  return b.people
    .filter((p) => !role || p.role === role)
    .map((p) => ({ ...p, books: books.filter((x) => (p.role === 'narrator' ? x.narrators : x.authors).includes(p.name)) }))
    // A page with one book would say nothing the review does not.
    .filter((p) => p.books.length > 1)
    .sort((a, c) => c.books.length - a.books.length || a.name.localeCompare(c.name));
}

export async function getPersonBySlug(role: Person['role'], slug: string): Promise<PersonWithBooks | null> {
  return (await getPeople(role)).find((p) => p.slug === slug) ?? null;
}

/* ---------- Comparisons ---------- */

export async function getComparisons(): Promise<Comparison[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'comparisons');
  const b = await bundle();
  const services = new Set(visibleServices(b).map((s) => s.slug));
  return b.comparisons.filter(
    (c) => (previewMode || c.status === 'published') && services.has(c.serviceA) && services.has(c.serviceB),
  );
}

export async function getComparisonBySlug(slug: string) {
  return (await getComparisons()).find((c) => c.slug === slug) ?? null;
}

/* ---------- FAQs, listen styles, links ---------- */

export async function getFaqs(scope: Faq['scope'], refSlug?: string): Promise<Faq[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'faqs');
  return (await bundle()).faqs
    .filter((f) => f.scope === scope && (refSlug ? f.refSlug === refSlug : true))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export type ListenStyleView = ListenStyle & {
  plans: { plan: PlanView; service: Service; blurb: string }[];
};

export async function getListenStyles(): Promise<ListenStyleView[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('content', 'plans');
  const b = await bundle();
  const services = visibleServices(b);
  const now = Date.now();
  return b.listenStyles.map((style) => ({
    ...style,
    plans: style.planIds.flatMap((id, i) => {
      const plan = b.plans.find((p) => p.id === id);
      const service = plan && services.find((s) => s.id === plan.serviceId);
      return plan && service ? [{ plan: toPlanView(plan, now), service, blurb: style.planBlurbs[i] }] : [];
    }),
  }));
}

export async function getAffiliateLinks() {
  'use cache';
  cacheLife('minutes');
  cacheTag('content', 'links');
  return (await bundle()).affiliateLinks;
}

/** Latest update date across visible content, for the "Updated" chip and sitemap. */
export async function getSiteLastUpdated(): Promise<string> {
  'use cache';
  cacheLife('hours');
  cacheTag('content');
  const b = await bundle();
  const dates = [
    ...visibleServices(b).map((s) => s.updatedAt),
    ...visibleBooks(b).map((x) => x.review?.updatedAt ?? ''),
    ...b.guides.map((g) => g.updatedAt),
  ].filter(Boolean);
  return dates.sort().at(-1) ?? new Date().toISOString().slice(0, 10);
}

/** Current year for the footer, cached so pages stay static. */
export async function getCurrentYear(): Promise<number> {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}
