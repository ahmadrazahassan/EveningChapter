import { getPosts, getSiteLastUpdated } from '@/lib/data';
import { site, siteName, siteUrl } from '@/site.config';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc822 = (iso: string) => new Date(`${iso.slice(0, 10)}T09:00:00Z`).toUTCString();

/** RSS feed of the blog, for readers and for the services that watch feeds for new pages. */
export async function GET() {
  const [posts, updated] = await Promise.all([getPosts({ limit: 30 }), getSiteLastUpdated()]);
  const items = posts
    .map((p) => {
      const url = `${siteUrl}/blog/${p.slug}`;
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><category>${esc(p.category)}</category><pubDate>${rfc822(p.publishedAt ?? p.updatedAt)}</pubDate><description>${esc(p.dek)}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(siteName)} blog</title><link>${siteUrl}/blog</link><atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/><description>${esc(site.tagline)}</description><language>en</language><lastBuildDate>${rfc822(updated)}</lastBuildDate>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
