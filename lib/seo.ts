import type { Metadata } from 'next';
import { formatRuntime, narratorLine } from './format';
import type { BookWithReview } from './schemas';
import { siteName } from '@/site.config';

/** Shortens a description at a word, so search results never show half a word. */
export function clip(text: string, max = 155): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
}

type PageMeta = {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'book';
  /** Leave out when the route has its own opengraph-image file. */
  image?: string | null;
  published?: string | null;
  modified?: string | null;
  index?: boolean;
};

/** One place for the title, description, canonical address and share card of a page. */
export function pageMeta({ title, description, path, type = 'website', image = '/opengraph-image', published, modified, index = true }: PageMeta): Metadata {
  const desc = clip(description);
  const images = image ? [{ url: image, width: 1200, height: 630, alt: title }] : undefined;
  const base = { title, description: desc, url: path, siteName, locale: 'en_US', ...(images ? { images } : {}) };
  return {
    title,
    description: desc,
    alternates: { canonical: path, types: { 'application/rss+xml': [{ url: '/feed.xml', title: `${siteName} blog` }] } },
    openGraph:
      type === 'article'
        ? { ...base, type, publishedTime: published ?? undefined, modifiedTime: modified ?? undefined }
        : { ...base, type },
    twitter: { card: 'summary_large_image', title, description: desc, ...(images ? { images } : {}) },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** Names the narrator in the title when it fits, because people search for who reads a book. */
export function bookMetaTitle(b: Pick<BookWithReview, 'title' | 'narrators'>): string {
  const base = `${b.title} audiobook review`;
  const full = `${base}, read by ${narratorLine(b.narrators)}`;
  return full.length <= 56 ? full : base;
}

export function bookMetaDescription(b: BookWithReview): string {
  const facts = `Read by ${narratorLine(b.narrators)}${b.runtimeMinutes ? `, ${formatRuntime(b.runtimeMinutes)}` : ''}.`;
  return clip(`${facts} ${b.review?.verdict ?? ''}`);
}

/** 827 becomes PT13H47M, the form schema.org uses for durations. */
export const isoDuration = (minutes: number) => `PT${Math.floor(minutes / 60)}H${minutes % 60}M`;
