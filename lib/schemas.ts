import { z } from 'zod';

/* Content lives in content/seed as JSON plus Markdown bodies. These schemas validate it at build time. */

export const pastels = ['mint', 'butter', 'lavender', 'peach', 'sky', 'pink', 'sand'] as const;
export const Pastel = z.enum(pastels);
export type Pastel = z.infer<typeof Pastel>;

export const Status = z.enum(['draft', 'published']);
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Use YYYY-MM-DD');

export const criteria = ['value', 'catalog', 'app', 'flexibility', 'trial', 'extras'] as const;
export const Criterion = z.enum(criteria);
export type Criterion = z.infer<typeof Criterion>;

export const ServiceScore = z.object({
  criterion: Criterion,
  score: z.number().min(0).max(5).multipleOf(0.5),
  note: z.string(),
});

export const Service = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  websiteUrl: z.url(),
  affiliateLinkSlug: z.string().nullable(),
  logoPath: z.string().nullable(),
  tagline: z.string(),
  bestFor: z.string().nullable(),
  skipIf: z.string().nullable(),
  model: z.enum(['credits', 'unlimited', 'hours', 'library', 'deals', 'mixed']),
  regions: z.array(z.string()),
  regionNote: z.string().nullable().default(null),
  ownerCompany: z.string().nullable(),
  freeTrialDays: z.number().int().positive().nullable(),
  trialTerms: z.string().nullable(),
  keepsBooksAfterCancel: z.boolean().nullable(),
  offlineListening: z.boolean().nullable(),
  scores: z.array(ServiceScore),
  overallScore: z.number().nullable().default(null),
  verdict: z.string().nullable(),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  bodyMd: z.string().nullable().default(null),
  trialNotes: z.string().nullable(),
  pastel: Pastel,
  illustrationPath: z.string().nullable(),
  status: Status,
  authorId: z.string().nullable(),
  publishedAt: isoDate.nullable(),
  updatedAt: isoDate,
  factsVerifiedAt: isoDate.nullable(),
  factSourceUrls: z.array(z.url()).default([]),
  sortOrder: z.number().int().default(100),
});
export type Service = z.infer<typeof Service>;

export const Plan = z.object({
  id: z.string(),
  serviceId: z.string(),
  name: z.string(),
  priceCents: z.number().int().nonnegative().nullable(),
  currency: z.string().length(3),
  billingPeriod: z.enum(['month', 'year', 'one_time']),
  region: z.string(),
  creditsPerPeriod: z.number().int().nullable(),
  listeningHours: z.number().int().nullable(),
  includes: z.array(z.string()),
  sourceUrl: z.url(),
  verifiedAt: isoDate.nullable(),
  sortOrder: z.number().int().default(100),
});
export type Plan = z.infer<typeof Plan>;

/** A plan as pages see it: the price is hidden when it is unverified or stale. */
export type PlanView = Plan & { isStale: boolean; displayPriceCents: number | null };

export const Book = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  authors: z.array(z.string()).min(1),
  narrators: z.array(z.string()),
  isbn13: z.string().regex(/^97[89]\d{10}$/),
  runtimeMinutes: z.number().int().positive().nullable(),
  audioPublisher: z.string().nullable(),
  releaseYear: z.number().int().nullable(),
  /** Release date of the US audio edition. Drives "new releases" ordering. */
  audioReleaseDate: isoDate.nullable().default(null),
  /** What listeners said, never mixed into our own rating. Average and count as shown by the source. */
  listenerRating: z
    .object({ source: z.string(), average: z.number().min(0).max(5), count: z.number().int().positive(), narration: z.number().min(0).max(5).nullable(), checkedAt: isoDate })
    .nullable()
    .default(null),
  seriesName: z.string().nullable(),
  seriesNumber: z.number().nullable(),
  genres: z.array(z.string()).min(1),
  coverPath: z.string().nullable(),
  coverSource: z.enum(['open_library', 'google_books', 'publisher', 'audiobooks_com_creative']).nullable(),
  coverCredit: z.string().nullable(),
  availableOnAudiobooksCom: z.boolean(),
  audiobooksComCheckedAt: isoDate.nullable(),
  /** The title page on Audiobooks.com, used by the book call to action. */
  audiobooksComUrl: z.url().nullable().default(null),
  /** Said instead of the general message when a title is not on Audiobooks.com yet. */
  availabilityNote: z.string().nullable().default(null),
  factSourceUrls: z.array(z.url()),
});
export type Book = z.infer<typeof Book>;

export const BookReview = z.object({
  id: z.string(),
  bookId: z.string(),
  authorId: z.string().nullable(),
  scoreStory: z.number().min(0).max(5).multipleOf(0.5).nullable(),
  scoreNarration: z.number().min(0).max(5).multipleOf(0.5).nullable(),
  scoreProduction: z.number().min(0).max(5).multipleOf(0.5).nullable(),
  overallScore: z.number().nullable().default(null),
  verdict: z.string().nullable(),
  bodyMd: z.string().nullable().default(null),
  spoilersMd: z.string().nullable().default(null),
  listeningNotes: z.string().nullable(),
  bestFor: z.string().nullable(),
  skipIf: z.string().nullable(),
  listenIfYouLiked: z.array(z.string()).default([]),
  /** Short plain warnings, only for things a source confirms are in the book. */
  contentNotes: z.array(z.string()).default([]),
  /** True for explicit books. They keep their review but stay off the home page. */
  mature: z.boolean().default(false),
  bestSpeed: z.number().nullable(),
  featured: z.boolean(),
  status: Status,
  publishedAt: isoDate.nullable(),
  updatedAt: isoDate,
});
export type BookReview = z.infer<typeof BookReview>;

export const Genre = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  shape: z.enum(['hexagon', 'roundsquare', 'flower', 'doublecircle', 'pill', 'starblob', 'circle', 'arch']),
  color: z.enum(['primary', ...pastels]),
  intro: z.string(),
  sortOrder: z.number().int(),
});
export type Genre = z.infer<typeof Genre>;
export type GenreWithCount = Genre & { count: number };

export const Guide = z.object({
  id: z.string(),
  slug: z.string(),
  kind: z.enum(['guide', 'list', 'post']),
  title: z.string(),
  /** A shorter title for search results, when the headline is long. */
  seoTitle: z.string().nullable().default(null),
  dek: z.string(),
  category: z.string(),
  pastel: Pastel,
  illustrationPath: z.string().nullable(),
  bodyMd: z.string().nullable().default(null),
  readingMinutes: z.number().int().nullable().default(null),
  relatedServiceSlugs: z.array(z.string()).default([]),
  /** Reviewed books the piece talks about. Their covers illustrate its card. */
  bookSlugs: z.array(z.string()).default([]),
  sources: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  listItems: z
    .array(z.object({ bookSlug: z.string(), blurb: z.string() }))
    .default([]),
  status: Status,
  authorId: z.string().nullable(),
  publishedAt: isoDate.nullable(),
  updatedAt: isoDate,
  sortOrder: z.number().int().default(100),
});
export type Guide = z.infer<typeof Guide>;

/** A narrator or author with more than one reviewed audiobook. */
export const Person = z.object({
  slug: z.string(),
  name: z.string(),
  role: z.enum(['narrator', 'author']),
  headline: z.string(),
  introMd: z.string(),
  startWith: z.string().nullable().default(null),
  startWhy: z.string().nullable().default(null),
  updatedAt: isoDate,
});
export type Person = z.infer<typeof Person>;

export const Comparison = z.object({
  id: z.string(),
  slug: z.string(),
  serviceA: z.string(),
  serviceB: z.string(),
  title: z.string(),
  dek: z.string(),
  categories: z.array(
    z.object({ label: z.string(), winner: z.enum(['a', 'b', 'tie']), note: z.string() }),
  ),
  verdict: z.string(),
  pickA: z.string(),
  pickB: z.string(),
  bodyMd: z.string().nullable().default(null),
  status: Status,
  updatedAt: isoDate,
});
export type Comparison = z.infer<typeof Comparison>;

export const Faq = z.object({
  id: z.string(),
  scope: z.enum(['home', 'service', 'book', 'comparison', 'guide']),
  refSlug: z.string().nullable(),
  question: z.string(),
  answer: z.string(),
  linkHref: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type Faq = z.infer<typeof Faq>;

export const ListenStyle = z.object({
  id: z.string(),
  label: z.string(),
  name: z.string(),
  explainer: z.string(),
  illustrationPath: z.string(),
  planIds: z.tuple([z.string(), z.string()]),
  planBlurbs: z.tuple([z.string(), z.string()]),
});
export type ListenStyle = z.infer<typeof ListenStyle>;

export const AffiliateLink = z.object({
  slug: z.string(),
  serviceSlug: z.string(),
  destinationUrl: z.url(),
  deepLinkTemplate: z.string().nullable(),
  isAffiliate: z.boolean(),
  /** True when the page must link straight to the partner instead of through /go (Amazon). */
  direct: z.boolean().default(false),
  active: z.boolean(),
});
export type AffiliateLink = z.infer<typeof AffiliateLink>;

/** A book together with its review, which is how most pages need it. */
export type BookWithReview = Book & { review: BookReview | null };

export const NewsletterInput = z.object({
  firstName: z.string().trim().min(1, 'Please add your first name').max(60),
  email: z.email('That email does not look right').max(254),
  sourcePath: z.string().max(300).default('/'),
  company: z.string().max(0).optional(), // honeypot, must stay empty
});

export const ContactInput = z.object({
  name: z.string().trim().min(1, 'Please add your name').max(80),
  email: z.email('That email does not look right').max(254),
  topic: z.enum(['correction', 'question', 'partnership', 'other']),
  message: z.string().trim().min(10, 'A little more detail helps').max(5000),
  website: z.string().max(0).optional(), // honeypot
});
