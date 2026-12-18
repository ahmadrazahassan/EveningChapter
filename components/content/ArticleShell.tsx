import Link from 'next/link';
import type { ReactNode } from 'react';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { ArticleCard } from '@/components/content/ArticleCard';
import { BookShelf } from '@/components/content/BookMini';
import { ServiceLogo } from '@/components/content/Cards';
import { Byline } from '@/components/content/ReviewParts';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getBooks, getGuides, getHeadlinePlan, getPosts, getServiceBySlug } from '@/lib/data';
import { formatDate, formatMoney, periodLabel } from '@/lib/format';
import type { Guide } from '@/lib/schemas';
import { isPlaceholder, site, siteName } from '@/site.config';

/** Centered 680px article layout shared by guides, lists and blog posts. */
export async function ArticleShell({ guide, toc, children }: { guide: Guide; toc?: { id: string; label: string }[]; children: ReactNode }) {
  const isPost = guide.kind === 'post';
  const pool = (isPost ? await getPosts() : await getGuides()).filter((g) => g.id !== guide.id);
  // Same category first, then the newest.
  const related = [...pool.filter((g) => g.category === guide.category), ...pool.filter((g) => g.category !== guide.category)].slice(0, 3);
  const books = guide.bookSlugs.length ? (await getBooks()).filter((b) => guide.bookSlugs.includes(b.slug)) : [];
  const section = isPost ? { label: 'Blog', href: '/blog' } : { label: 'Guides', href: '/guides' };
  return (
    <>
      <TopSheet>
        <div className="mx-auto max-w-[760px] text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, section, { label: guide.title }]} />
          <div className="mt-8 flex justify-center gap-2">
            {guide.status === 'draft' && <span className="chip chip-filled">Draft preview</span>}
            <span className="chip">{guide.category}</span>
          </div>
          <h1 className="t-h1 mt-6">{guide.title}</h1>
          <p className="mx-auto mt-5 max-w-[52ch] text-[17px] text-muted md:text-lg">{guide.dek}</p>
          <div className="mt-6 flex flex-col items-center gap-1">
            <Byline updated={guide.updatedAt} />
            {guide.readingMinutes && <span className="t-micro text-muted">{guide.readingMinutes} min read</span>}
          </div>
        </div>
      </TopSheet>
      <Section tight>
        <article className="rounded-[32px] bg-white px-5 py-12 md:px-10 md:py-16">
          {toc && toc.length > 3 && (
            <nav aria-label="On this page" className="prose-site mb-12 rounded-[20px] bg-sand p-6">
              <p className="t-micro !mt-0 text-muted">On this page</p>
              <ol className="!mt-3 !list-none !pl-0 space-y-1.5">
                {toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="!no-underline hover:!underline">{t.label}</a></li>)}
              </ol>
            </nav>
          )}
          {children}
          {guide.sources.length > 0 && (
            <div className="prose-site mt-12 border-t border-line-soft pt-6">
              <h2 className="!mt-0 !text-[20px]">Sources</h2>
              <ul className="!mt-3 text-[15px]">
                {guide.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.label}</a></li>)}
              </ul>
            </div>
          )}
          {guide.relatedServiceSlugs.length > 0 && <InlineCtas slugs={guide.relatedServiceSlugs} />}
          <AuthorBox />
        </article>
      </Section>
      {books.length > 0 && (
        <Section labelledBy="post-books-title" tight>
          <h2 id="post-books-title" className="t-h2 mb-10 text-center">Audiobooks in this piece</h2>
          <BookShelf books={books.slice(0, 12)} />
        </Section>
      )}
      {related.length > 0 && (
        <Section sheet labelledBy="related-title">
          <h2 id="related-title" className="t-h2 mb-10 text-center">Keep reading</h2>
          <div className="grid gap-5 md:grid-cols-3">{related.map((g) => <ArticleCard key={g.id} guide={g} />)}</div>
        </Section>
      )}
    </>
  );
}

/** CTA boxes built from data, never hard coded prices. */
async function InlineCtas({ slugs }: { slugs: string[] }) {
  const services = (await Promise.all(slugs.map((s) => getServiceBySlug(s)))).filter((s) => s != null);
  const items = await Promise.all(services.map(async (s) => ({ s, plan: await getHeadlinePlan(s.id) })));
  return (
    <div className={`prose-site mt-14 grid gap-4 ${items.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {items.map(({ s, plan }) => (
        <div key={s.id} className={`bg-pastel-${s.pastel} !mt-0 flex flex-col items-center rounded-[20px] p-6 text-center`}>
          <ServiceLogo service={s} size={40} className="mb-3" />
          <p className="font-display text-xl font-semibold text-ink">{s.name}</p>
          <p className="!mt-2 text-sm text-ink-2">
            {plan?.displayPriceCents != null ? `${formatMoney(plan.displayPriceCents)} ${periodLabel(plan.billingPeriod)}, checked ${formatDate(plan.verifiedAt)}` : 'Check the current price on the official site'}
          </p>
          <div className="!mt-4"><AffiliateButton service={s} plan={plan} placement="guide_inline" size="sm" /></div>
          <Link href={`/reviews/${s.slug}`} className="!mt-3 text-sm">Read our review</Link>
        </div>
      ))}
    </div>
  );
}

function AuthorBox() {
  const name = isPlaceholder(site.author.name) ? 'The editor' : site.author.name;
  const bio = isPlaceholder(site.author.bio)
    ? `Edits ${siteName}. If you spot a mistake or a price that has changed, write in and we will fix it.`
    : site.author.bio;
  return (
    <aside className="prose-site mt-14 flex items-start gap-4 rounded-[20px] border border-line p-6">
      <div className="!mt-0">
        <p className="t-micro !mt-0 text-muted">Written by</p>
        <p className="!mt-1 font-display text-lg font-semibold text-ink">{name}, {site.author.role}</p>
        <p className="!mt-2 text-[15px]">{bio}</p>
        <p className="!mt-2 flex gap-5 text-sm"><Link href="/about">About us</Link><Link href="/contact">Contact</Link></p>
      </div>
    </aside>
  );
}
