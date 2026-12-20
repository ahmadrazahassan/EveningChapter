import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { ServiceCard, ServiceLogo } from '@/components/content/Cards';
import { FaqList } from '@/components/content/FaqSection';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown } from '@/components/content/Markdown';
import { Byline, NotesBox, PriceTable, ProsCons, ScoreBreakdown } from '@/components/content/ReviewParts';
import { StickyCta } from '@/components/content/StickyCta';
import { Illustration } from '@/components/illustrations/Illustration';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { ExternalButton } from '@/components/ui/Button';
import { Score } from '@/components/ui/Score';
import { directLink, isAffiliateLink } from '@/lib/affiliate';
import { getComparisons, getFaqs, getHeadlinePlan, getPlansForService, getServiceBySlug, getServices } from '@/lib/data';
import { breadcrumbLd, serviceReviewLd } from '@/lib/jsonld';
import { withPlaceholder } from '@/lib/static-params';
import { pageMeta } from '@/lib/seo';

export async function generateStaticParams() {
  return withPlaceholder((await getServices()).map((s) => ({ slug: s.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/reviews/[slug]'>): Promise<Metadata> {
  const s = await getServiceBySlug((await params).slug);
  if (!s) return {};
  return pageMeta({
    title: `${s.name} review: price, catalog and how to cancel`, description: s.verdict ?? s.tagline, path: `/reviews/${s.slug}`,
    type: 'article', published: s.publishedAt, modified: s.updatedAt, index: s.status !== 'draft',
  });
}

export default async function ServiceReviewPage({ params }: PageProps<'/reviews/[slug]'>) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const [plans, headline, faqs, all, comparisons] = await Promise.all([
    getPlansForService(service.id), getHeadlinePlan(service.id), getFaqs('service', service.slug), getServices(), getComparisons(),
  ]);
  const pricesChecked = plans.map((p) => p.verifiedAt).filter(Boolean).sort().at(-1) ?? null;
  const alternatives = all.filter((s) => s.id !== service.id && s.regions.includes('US')).slice(0, 3);
  const related = comparisons.filter((c) => c.serviceA === service.slug || c.serviceB === service.slug);
  const usOnlyNote = !service.regions.includes('US');
  const paid = isAffiliateLink(service.affiliateLinkSlug);

  return (
    <>
      <JsonLd data={[serviceReviewLd(service), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'App reviews', path: '/reviews' }, { name: service.name, path: `/reviews/${service.slug}` }])]} />
      <TopSheet>
        <div className="text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'App reviews', href: '/reviews' }, { label: service.name }]} />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {service.status === 'draft' && <span className="chip chip-filled">Draft preview</span>}
            {usOnlyNote && <span className="chip">Not offered in the US</span>}
            {service.bestFor && <span className="chip">{service.bestFor}</span>}
          </div>
          <ServiceLogo service={service} size={64} className="mx-auto mt-8" />
          <h1 className="t-h1 mt-5">{service.name} review</h1>
          <p className="mx-auto mt-5 max-w-[48ch] text-[17px] text-muted md:text-lg">{service.tagline}</p>
          <div className="mt-6 flex justify-center"><Byline updated={service.updatedAt} pricesChecked={pricesChecked} /></div>
        </div>

        {/* Verdict card */}
        <div className="mx-auto mt-12 grid max-w-[1000px] gap-5 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[24px] bg-sand p-7 md:p-9">
            <p className="t-micro text-muted">Our verdict</p>
            <div className="mt-4"><Score value={service.overallScore} size="lg" /></div>
            <p className="mt-6 text-[17px] leading-relaxed text-ink">{service.verdict}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.bestFor && <div><dt className="t-micro text-muted">Best for</dt><dd className="mt-1 text-ink">{service.bestFor}</dd></div>}
              {service.skipIf && <div><dt className="t-micro text-muted">Skip if</dt><dd className="mt-1 text-ink">{service.skipIf}</dd></div>}
            </dl>
          </div>
          <div className={`bg-pastel-${service.pastel} flex flex-col items-center justify-between gap-6 rounded-[24px] p-7`}>
            <Illustration src={service.illustrationPath} className="h-[180px] w-auto" sizes="200px" fallback={{ kind: 'round', color: 'green', headphones: true, size: 150 }} />
            <div className="flex flex-col items-center gap-3">
              <AffiliateButton service={service} plan={headline} placement="review_verdict" />
              {service.freeTrialDays != null && !directLink(service.affiliateLinkSlug) && (
                <ExternalButton href={`/go/${service.affiliateLinkSlug}?p=review_visit`} rel={paid ? 'sponsored nofollow noopener' : 'nofollow noopener'} variant="light" size="sm">
                  Visit {service.name}
                </ExternalButton>
              )}
            </div>
          </div>
        </div>
      </TopSheet>

      <Section tight labelledBy="scores-title">
        <div className="mx-auto max-w-[760px]">
          <h2 id="scores-title" className="t-h3 text-center">How it scores</h2>
          <div className="mt-6 rounded-[24px] bg-white p-6 md:p-8"><ScoreBreakdown scores={service.scores} /></div>
        </div>
      </Section>

      <Section sheet tight labelledBy="prices-title">
        <div className="mx-auto max-w-[1000px]">
          <h2 id="prices-title" className="t-h3 text-center">Plans and prices</h2>
          <p className="t-small mx-auto mt-3 max-w-[52ch] text-center text-muted">
            Taken from {service.name}&apos;s own pages, with a link to each source. A price older than 45 days is hidden until we check it again.
          </p>
          <div className="mt-8"><PriceTable plans={plans} service={service} /></div>
        </div>
      </Section>

      <Section tight>
        <article className="rounded-[32px] bg-white px-5 py-12 md:px-10 md:py-16">
          <Markdown>{service.bodyMd}</Markdown>
          <div className="mx-auto mt-14 max-w-[680px]">
            <NotesBox title="Our trial notes" notes={service.trialNotes} updated={service.updatedAt} />
          </div>
        </article>
      </Section>

      <Section sheet tight>
        <div className="mx-auto max-w-[1000px]"><ProsCons pros={service.pros} cons={service.cons} /></div>
        <div className="mt-10 flex justify-center">
          <AffiliateButton service={service} plan={headline} placement="review_bottom" />
        </div>
      </Section>

      {alternatives.length > 0 && (
        <section aria-labelledby="alt-title" className="py-16 md:py-24">
          <div className="container-site text-center">
            <h2 id="alt-title" className="t-h2">Alternatives to {service.name}</h2>
            {related.length > 0 && (
              <p className="mt-4 text-muted">
                Compare:{' '}
                {related.map((c, i) => (
                  <span key={c.slug}>{i > 0 && ' · '}<Link href={`/compare/${c.slug}`} className="link">{c.title}</Link></span>
                ))}
              </p>
            )}
          </div>
          <ul className="container-site mt-10 flex flex-wrap justify-center gap-5">
            {alternatives.map((s) => <li key={s.id}><ServiceCard service={s} /></li>)}
          </ul>
        </section>
      )}

      {faqs.length > 0 && (
        <Section sheet tight labelledBy="svc-faq-title">
          <div className="mx-auto max-w-[820px]">
            <h2 id="svc-faq-title" className="t-h3 mb-6 text-center">{service.name} questions</h2>
            <FaqList faqs={faqs} />
          </div>
        </Section>
      )}

      <StickyCta label={service.name} note={paid ? 'Affiliate link' : undefined}>
        <AffiliateButton service={service} plan={headline} placement="sticky_bar" size="sm" showTerms={false} />
      </StickyCta>
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
