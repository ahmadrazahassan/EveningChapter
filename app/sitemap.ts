import type { MetadataRoute } from 'next';
import { getBooks, getComparisons, getGenres, getGuides, getPeople, getPosts, getServices, getSiteLastUpdated } from '@/lib/data';
import { articleHref, personHref } from '@/lib/links';
import { siteUrl } from '@/site.config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, books, guides, posts, people, comparisons, genres, updated] = await Promise.all([
    getServices(), getBooks(), getGuides(), getPosts(), getPeople(), getComparisons(), getGenres({ withCounts: true }), getSiteLastUpdated(),
  ]);
  // Drafts (visible only in preview mode) never go in the sitemap.
  const live = <T extends { status: string }>(items: T[]) => items.filter((x) => x.status === 'published');
  const staticPaths = ['', '/reviews', '/books', '/books/a-to-z', '/narrators', '/authors', '/guides', '/blog', '/compare', '/about', '/how-we-review', '/editorial-policy', '/affiliate-disclosure', '/partners', '/privacy', '/terms', '/cookies', '/contact'];
  return [
    ...staticPaths.map((p) => ({ url: `${siteUrl}${p}`, lastModified: updated })),
    ...live(services).map((s) => ({ url: `${siteUrl}/reviews/${s.slug}`, lastModified: s.updatedAt })),
    ...books.filter((b) => b.review?.status === 'published').map((b) => ({
      url: `${siteUrl}/books/${b.slug}`,
      lastModified: b.review!.updatedAt,
      ...(b.coverPath ? { images: [`${siteUrl}${b.coverPath}`] } : {}),
    })),
    ...live([...posts, ...guides]).map((g) => ({ url: `${siteUrl}${articleHref(g)}`, lastModified: g.updatedAt })),
    ...people.map((p) => ({ url: `${siteUrl}${personHref(p)}`, lastModified: p.updatedAt })),
    ...live(comparisons).map((c) => ({ url: `${siteUrl}/compare/${c.slug}`, lastModified: c.updatedAt })),
    ...genres.map((g) => ({ url: `${siteUrl}/genres/${g.slug}`, lastModified: updated })),
  ];
}
