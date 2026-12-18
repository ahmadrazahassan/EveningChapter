import { isPlaceholder, site, siteName, siteUrl } from '@/site.config';
import { articleHref, personHref } from './links';
import type { BookWithReview, Faq, Guide, Person, Service } from './schemas';
import { isoDuration } from './seo';

const author = () =>
  isPlaceholder(site.author.name)
    ? { '@type': 'Organization', name: siteName }
    : { '@type': 'Person', '@id': `${siteUrl}/about#editor`, name: site.author.name, jobTitle: site.author.role, url: `${siteUrl}/about`, ...(site.author.links.length ? { sameAs: site.author.links.map((l) => l.url) } : {}) };

const publisher = () => ({ '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: siteName, url: siteUrl, logo: `${siteUrl}/brand/evening-chapter-mark.png` });

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  ...publisher(),
  ...(site.social.length ? { sameAs: site.social.map((s) => s.url) } : {}),
  publishingPrinciples: `${siteUrl}/editorial-policy`,
  ...(isPlaceholder(site.contactEmail) ? {} : { email: site.contactEmail }),
});

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteName,
  url: siteUrl,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/search?q={query}`,
    'query-input': 'required name=query',
  },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: `${siteUrl}${it.path}`,
  })),
});

export const faqLd = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

/** No aggregate ratings anywhere: there are no user ratings on this site. */
export const serviceReviewLd = (s: Service) => ({
  '@context': 'https://schema.org',
  '@type': 'Review',
  name: `${s.name} review`,
  author: author(),
  datePublished: s.publishedAt ?? undefined,
  dateModified: s.updatedAt,
  reviewBody: s.verdict ?? undefined,
  itemReviewed: { '@type': 'SoftwareApplication', name: s.name, applicationCategory: 'MultimediaApplication', operatingSystem: 'iOS, Android, Web', url: s.websiteUrl },
  ...(s.overallScore != null
    ? { reviewRating: { '@type': 'Rating', ratingValue: s.overallScore, bestRating: 5, worstRating: 0 } }
    : {}),
  publisher: publisher(),
});

const audiobook = (b: BookWithReview) => ({
  '@type': 'Audiobook',
  '@id': `${siteUrl}/books/${b.slug}#audiobook`,
  name: b.title,
  url: `${siteUrl}/books/${b.slug}`,
  author: b.authors.map((name) => ({ '@type': 'Person', name })),
  readBy: b.narrators.filter((n) => n !== 'Full cast').map((name) => ({ '@type': 'Person', name })),
  isbn: b.isbn13,
  bookFormat: 'https://schema.org/AudiobookFormat',
  inLanguage: 'en',
  ...(b.runtimeMinutes ? { duration: isoDuration(b.runtimeMinutes) } : {}),
  ...(b.audioReleaseDate ? { datePublished: b.audioReleaseDate } : {}),
  ...(b.coverPath ? { image: `${siteUrl}${b.coverPath}` } : {}),
  ...(b.audioPublisher ? { publisher: { '@type': 'Organization', name: b.audioPublisher } } : {}),
});

/**
 * A book with a rating of ours is a Review. Without one it is described as an Audiobook only:
 * the listener average belongs to Audible and is never marked up as ours.
 */
export const bookReviewLd = (b: BookWithReview) =>
  b.review?.overallScore == null
    ? { '@context': 'https://schema.org', ...audiobook(b) }
    : {
        '@context': 'https://schema.org',
        '@type': 'Review',
        name: `${b.title} audiobook review`,
        url: `${siteUrl}/books/${b.slug}`,
        author: author(),
        datePublished: b.review.publishedAt ?? undefined,
        dateModified: b.review.updatedAt,
        reviewBody: b.review.verdict ?? undefined,
        itemReviewed: audiobook(b),
        reviewRating: { '@type': 'Rating', ratingValue: b.review.overallScore, bestRating: 5, worstRating: 0 },
        publisher: publisher(),
      };

/** `covers` are paths of real book covers from the piece, used as its pictures. */
export const articleLd = (g: Guide, covers: string[] = []) => ({
  '@context': 'https://schema.org',
  '@type': g.kind === 'post' ? 'BlogPosting' : 'Article',
  headline: g.title,
  description: g.dek,
  url: `${siteUrl}${articleHref(g)}`,
  mainEntityOfPage: `${siteUrl}${articleHref(g)}`,
  image: [...covers.slice(0, 3), '/opengraph-image'].map((p) => `${siteUrl}${p}`),
  datePublished: g.publishedAt ?? undefined,
  dateModified: g.updatedAt,
  articleSection: g.category,
  inLanguage: 'en',
  author: author(),
  publisher: publisher(),
  ...(g.sources.length ? { citation: g.sources.map((s) => s.url) } : {}),
});

export const blogLd = (posts: Guide[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: `${siteName} blog`,
  url: `${siteUrl}/blog`,
  publisher: publisher(),
  blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${siteUrl}/blog/${p.slug}`, datePublished: p.publishedAt ?? undefined, dateModified: p.updatedAt, author: author() })),
});

export const bookListLd = (name: string, books: { title: string; slug: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: books.length,
  itemListElement: books.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.title, url: `${siteUrl}/books/${b.slug}` })),
});

export const personLd = (p: Person & { books: BookWithReview[] }) => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: p.role === 'narrator' ? `Audiobooks narrated by ${p.name}` : `${p.name} on audio`,
  url: `${siteUrl}${personHref(p)}`,
  about: { '@type': 'Person', name: p.name, jobTitle: p.role === 'narrator' ? 'Audiobook narrator' : 'Author' },
  mainEntity: { '@type': 'ItemList', itemListElement: p.books.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}/books/${b.slug}`, name: b.title })) },
});

export const aboutLd = () => ({ '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${siteUrl}/about`, mainEntity: author() });
