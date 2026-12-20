import Link from 'next/link';
import { Books, CalendarCheck, Headphones, Receipt, Scales, CalendarBlank, CurrencyDollar, DoorOpen } from '@phosphor-icons/react/dist/ssr';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { AudibleBand, AudibleButton, AudibleNote } from '@/components/content/AudibleCta';
import { ArticleCard } from '@/components/content/ArticleCard';
import { BookShelf } from '@/components/content/BookMini';
import { ComparisonTable } from '@/components/content/ComparisonTable';
import { ServiceLogo } from '@/components/content/Cards';
import { FaqList } from '@/components/content/FaqSection';
import { JsonLd } from '@/components/content/JsonLd';
import { StickyCta } from '@/components/content/StickyCta';
import { PicksBoard } from '@/components/home/PicksBoard';
import { Hero } from '@/components/home/Hero';
import { ListenStyles, type ListenStyleData } from '@/components/home/ListenStyles';
import { GenreShape } from '@/components/illustrations/GenreShape';
import { Illustration } from '@/components/illustrations/Illustration';
import { Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import {
  getBooks, getFaqs, getGenres, getGuides, getHeadlinePlan, getListenStyles, getHomeShelves, getPosts, getServices,
} from '@/lib/data';
import { isAffiliateLink } from '@/lib/affiliate';
import { formatDate, formatMoney, periodLabel } from '@/lib/format';
import { organizationLd, websiteLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';
import { site, siteName } from '@/site.config';

const methodIcons = { Headphones, Receipt, CalendarCheck, Scales } as const;
const listenArt: Record<string, Parameters<typeof Illustration>[0]['fallback']> = {
  credits: { kind: 'flower', color: 'coral', book: true, size: 160 },
  heavy: { kind: 'round', color: 'blue', headphones: true, size: 160 },
  free: { kind: 'round', color: 'green', book: true, size: 160 },
};

export const metadata = {
  ...pageMeta({
    title: `Audiobook reviews, apps compared and new releases`,
    description: 'Which audiobook app to pick and what to hear next. Honest reviews of Audiobooks.com, Audible, Spotify and more, plus the new audiobooks of 2026.',
    path: '/',
  }),
  title: { absolute: `${siteName}: audiobook reviews and apps compared` },
};

export default async function HomePage() {
  const [shelves, services, styles, all, genres, guides, posts, faqs] = await Promise.all([
    getHomeShelves(), getServices(), getListenStyles(), getBooks(),
    getGenres({ withCounts: true }), getGuides({ limit: 3 }), getPosts({ limit: 6 }), getFaqs('home'),
  ]);
  const rows = await Promise.all(services.map(async (s) => ({ service: s, plan: await getHeadlinePlan(s.id) })));
  const bookCount = all.length;
  const abc = services.find((s) => s.slug === 'audiobooks-com');
  const audible = services.find((s) => s.slug === 'audible');
  const abcPlan = rows.find((r) => r.service.slug === 'audiobooks-com')?.plan ?? null;
  // True only after the Audiobooks.com affiliate ID is set in site.config.ts.
  const abcLive = Boolean(abc?.freeTrialDays) && isAffiliateLink('audiobooks-com');

  const listenData: ListenStyleData[] = styles.map((st) => ({
    id: st.id,
    label: st.label,
    name: st.name,
    explainer: st.explainer,
    art: (
      <Illustration src={st.illustrationPath} className="h-full w-auto" sizes="200px" fallback={listenArt[st.id]} />
    ),
    cards: st.plans.map(({ plan, service, blurb }) => ({
      planName: plan.name,
      serviceName: service.name,
      serviceSlug: service.slug,
      price: plan.displayPriceCents == null ? null : formatMoney(plan.displayPriceCents, plan.currency),
      period: plan.billingPeriod === 'year' ? 'year' : 'month',
      blurb,
      checked: plan.isStale ? null : formatDate(plan.verifiedAt),
      includes: plan.includes,
    })),
  }));

  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd()]} />

      {/* 7.1 + 7.2: header and hero share the first sheet */}
      <TopSheet>
        <Hero
          books={all}
          trialCta={abcLive && abc ? (
            <AffiliateButton service={abc} plan={abcPlan} placement="home_hero_trial" size="lg" label="Start your 3 book free trial" />
          ) : undefined}
        />
      </TopSheet>

      {/* 7.3 Our picks */}
      <section aria-labelledby="picks-title" className="py-20 md:py-28">
        <div className="container-site">
          <SectionHeader
            id="picks-title"
            eyebrow="Our picks"
            title="Every audiobook app, at a glance"
            intro={`Seven services on one board, with scores from our full reviews and prices checked ${abcPlan?.verifiedAt ? formatDate(abcPlan.verifiedAt) : 'by hand'}. Tap any app for the fine print.`}
          />
          <PicksBoard rows={rows} featuredSlug="audiobooks-com" />
        </div>
      </section>

      {/* 7.4 New releases: a full shelf, all at once */}
      <Section labelledBy="latest-title" className="-mt-10 md:-mt-16">
        <SectionHeader
          id="latest-title"
          title="New releases, reviewed"
          intro="The audiobooks people are talking about right now, with what critics and listeners actually said."
        />
        <BookShelf books={shelves.fresh} />
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <AudibleButton placement="home_new" />
          <ButtonLink href="/lists/best-audiobooks-of-2026">The best of 2026</ButtonLink>
          <ButtonLink href="/books?year=2026">Everything new in 2026</ButtonLink>
        </div>
        <AudibleNote className="mt-3 text-center text-muted" />
      </Section>

      {/* 7.4 How do you like to listen? */}
      <Section sheet labelledBy="listen-title">
        <SectionHeader
          id="listen-title"
          title="How do you like to listen?"
          intro="Pick the way you listen and we will show the plan that makes the most sense."
        />
        <ListenStyles styles={listenData} />
      </Section>

      {/* Audible spotlight */}
      {audible && (
        <Section labelledBy="audible-title" className="-mb-16 md:-mb-24">
          <div className="grid items-center gap-10 rounded-[32px] bg-white p-6 md:p-12 lg:grid-cols-2">
            <div className="flex aspect-[3/2] items-end justify-center overflow-hidden rounded-[20px] bg-butter">
              <Illustration src={audible.illustrationPath} className="h-[90%] w-auto" sizes="(min-width: 1024px) 420px, 70vw" fallback={{ kind: 'flower', color: 'coral', book: true, size: 220 }} />
            </div>
            <div className="text-center lg:text-left">
              <span className="flex items-center justify-center gap-3 font-display text-lg font-semibold text-ink lg:justify-start"><ServiceLogo service={audible} size={32} />{audible.name}</span>
              <h2 id="audible-title" className="t-h2 mt-4">The biggest shelf of the lot</h2>
              <ul className="mx-auto mt-8 max-w-[46ch] space-y-5 text-left lg:mx-0">
                <li className="flex gap-4"><Books size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                  <span><strong className="font-semibold text-ink">The books.</strong> The widest choice we know of, plus Audible Originals you will not find elsewhere.</span></li>
                {audible.trialTerms && (
                  <li className="flex gap-4"><CalendarBlank size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                    <span><strong className="font-semibold text-ink">The trial.</strong> {audible.trialTerms}</span></li>
                )}
                <li className="flex gap-4"><DoorOpen size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                  <span><strong className="font-semibold text-ink">Leaving.</strong> Books bought with Premium Plus credits stay yours. Books from the Standard plan go when you cancel.</span></li>
              </ul>
              <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <AudibleButton placement="home_audible" />
                <ButtonLink href="/reviews/audible">Read our review</ButtonLink>
              </div>
              <AudibleNote className="mt-3 text-muted" />
            </div>
          </div>
        </Section>
      )}

      {/* 7.6 More shelves */}
      <Section labelledBy="shelves-title">
        <SectionHeader id="shelves-title" title="More to press play on" intro="Three shortcuts for when you know the mood but not the title." />
        <div className="space-y-16">
          {[
            { title: 'Read by the author', text: 'Memoirs and big ideas in the voice of the person who wrote them.', books: shelves.byAuthor, href: '/lists/audiobooks-read-by-the-author', link: 'All author read picks' },
            { title: 'Finished in a weekend', text: 'Under eight hours, so one good walk and a few chores will do it.', books: shelves.short, href: '/lists/short-audiobooks', link: 'More short audiobooks' },
            { title: 'Worth a whole credit', text: 'Over 20 hours each, so one credit buys a lot of listening.', books: shelves.long, href: '/lists/long-audiobooks-worth-a-credit', link: 'More long audiobooks' },
          ].map((s) => (
            <div key={s.title}>
              <div className="mb-7 flex flex-col items-center gap-2 text-center">
                <h3 className="t-h3">{s.title}</h3>
                <p className="t-small max-w-[48ch] text-muted">{s.text}</p>
              </div>
              <BookShelf books={s.books} headingLevel="h4" />
              <p className="mt-7 text-center"><Link href={s.href} className="link text-[15px] font-medium">{s.link}</Link></p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/books">See all {bookCount} book reviews</ButtonLink>
          <ButtonLink href="/books/a-to-z">Browse A to Z</ButtonLink>
        </div>
      </Section>

      {/* 7.6 Browse by mood */}
      {genres.length > 0 && (
        <Section sheet labelledBy="mood-title">
          <SectionHeader id="mood-title" title="What are you in the mood for?" />
          <ul className="mx-auto flex max-w-[1100px] flex-wrap items-end justify-center gap-x-5 gap-y-10 md:gap-x-7">
            {genres.map((g) => (
              <li key={g.id} className="flex flex-col items-center">
                <Link href={`/genres/${g.slug}`} className="hop-on-hover group flex flex-col items-center gap-0">
                  <GenreShape shape={g.shape} color={g.color} size={84} className="hop-target md:h-[96px] md:w-[96px]" />
                  <span className="hairline w-[104px] bg-ink" aria-hidden />
                  <span className="mt-3 font-display text-[17px] font-medium text-ink group-hover:underline group-hover:decoration-primary group-hover:decoration-2 group-hover:underline-offset-4">{g.name}</span>
                  <span className="t-micro mt-1 text-muted">{g.count} {g.count === 1 ? 'review' : 'reviews'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* 7.7 Audiobooks.com spotlight */}
      {abc && (
        <Section labelledBy="spotlight-title">
          <div className="grid items-center gap-10 rounded-[32px] bg-white p-6 md:p-12 lg:grid-cols-2">
            <div className="text-center lg:text-left">
              <span className="font-display text-lg font-semibold text-ink">{abc.name}</span>
              <h2 id="spotlight-title" className="t-h2 mt-4">Thinking about Audiobooks.com?</h2>
              <ul className="mx-auto mt-8 max-w-[46ch] space-y-5 text-left lg:mx-0">
                {abc.trialTerms && (
                  <li className="flex gap-4"><CalendarBlank size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                    <span><strong className="font-semibold text-ink">The trial.</strong> {abc.trialTerms}</span></li>
                )}
                {abcPlan?.displayPriceCents != null && (
                  <li className="flex gap-4"><CurrencyDollar size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                    <span><strong className="font-semibold text-ink">After the trial.</strong> {formatMoney(abcPlan.displayPriceCents)} {periodLabel(abcPlan.billingPeriod)} for one credit, plus tax. Checked {formatDate(abcPlan.verifiedAt)}.</span></li>
                )}
                <li className="flex gap-4"><DoorOpen size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                  <span><strong className="font-semibold text-ink">Leaving.</strong> Cancel any time from your account on the website. Books bought with credits stay in your library.</span></li>
              </ul>
              <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:items-start lg:justify-start">
                {abc.freeTrialDays && (
                  <AffiliateButton service={abc} plan={abcPlan} placement="home_spotlight" label="Start your free trial" />
                )}
                <ButtonLink href="/reviews/audiobooks-com">Read the full review</ButtonLink>
              </div>
              {abc.freeTrialDays && abc.freeTrialDays > 5 && (
                <p className="mx-auto mt-6 max-w-[46ch] rounded-2xl bg-sand px-4 py-3 text-left text-[14px] text-ink lg:mx-0">
                  Tip: set a reminder for day {abc.freeTrialDays - 5} so you can cancel in time if it is not for you.
                </p>
              )}
            </div>
            <div className="flex aspect-[3/2] items-end justify-center overflow-hidden rounded-[20px] bg-mint">
              <Illustration src="/images/spotlight.png" width={1536} height={1024} className="h-[90%] w-auto" sizes="(min-width: 1024px) 520px, 90vw" fallback={{ kind: 'star', color: 'orange', headphones: true, book: true, size: 220 }} />
            </div>
          </div>
        </Section>
      )}

      {/* 7.8 Quick comparison */}
      <Section labelledBy="compare-title" className="-mt-10 md:-mt-16">
        <SectionHeader
          id="compare-title"
          title="The quick comparison"
          intro="The basics side by side. Prices are for the United States and each one shows the day we checked it."
        />
        <ComparisonTable rows={rows} />
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <AudibleButton placement="home_compare" />
          <ButtonLink href="/compare">See every comparison</ButtonLink>
        </div>
        <AudibleNote className="mt-3 text-center text-muted" />
      </Section>

      {/* 7.9 Blog */}
      <Section labelledBy="blog-title">
        <SectionHeader id="blog-title" title="From the blog" intro="News, award winners and every big series in the right order." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => <Reveal key={p.id} delay={i * 60}><ArticleCard guide={p} /></Reveal>)}
        </div>
        <div className="mt-12 flex justify-center">
          <ButtonLink href="/blog">Read the blog</ButtonLink>
        </div>
      </Section>

      {/* 7.9 Guides */}
      <Section sheet labelledBy="guides-title">
        <SectionHeader id="guides-title" title="Guides that save you money and time" />
        <div className="grid gap-5 md:grid-cols-3">
          {guides.map((g, i) => <Reveal key={g.id} delay={i * 60}><ArticleCard guide={g} /></Reveal>)}
        </div>
        <div className="mt-12 flex justify-center">
          <ButtonLink href="/guides">All guides</ButtonLink>
        </div>
      </Section>

      {/* 7.10 How we review (OWNER_CONFIRM texts live in site.config.ts) */}
      <Section labelledBy="method-title">
        <SectionHeader id="method-title" title="How we review" />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {site.methodClaims.map((m) => {
            const Icon = methodIcons[m.icon];
            return (
              <li key={m.title} className="text-center">
                <Icon size={34} weight="light" className="mx-auto text-ink" aria-hidden />
                <h3 className="mt-4 text-[19px] font-semibold">{m.title}</h3>
                <p className="t-small mx-auto mt-2 max-w-[28ch] text-muted">{m.text}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-12 text-center">
          <Link href="/how-we-review" className="link font-medium">Read our full method</Link>
        </p>
      </Section>

      {/* 7.11 FAQ */}
      <Section sheet labelledBy="faq-title">
        <SectionHeader id="faq-title" title="Questions we get a lot" />
        <div className="mx-auto max-w-[820px]">
          <FaqList faqs={faqs} />
        </div>
      </Section>

      <AudibleBand
        placement="home_band"
        title="Find your next audiobook on Audible"
        text="Look through new releases, classics and Audible Originals, then pick a plan only if you like what you see."
      />

      {abcLive && abc ? (
        <StickyCta label="30 day free trial" note="Affiliate link">
          <AffiliateButton service={abc} plan={abcPlan} placement="home_sticky" size="sm" label="Try it free" showTerms={false} />
        </StickyCta>
      ) : (
        <StickyCta label="Audible" note="Affiliate link">
          <AudibleButton placement="home_sticky" size="sm" label="Browse books" />
        </StickyCta>
      )}
    </>
  );
}
