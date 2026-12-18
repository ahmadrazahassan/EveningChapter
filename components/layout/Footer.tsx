import Link from 'next/link';
import { GenreShape } from '@/components/illustrations/GenreShape';
import { LogoMark } from '@/components/illustrations/Logo';
import { getCurrentYear } from '@/lib/data';
import { isPlaceholder, site, siteName } from '@/site.config';

const top = [
  { href: '/reviews', label: 'App reviews' },
  { href: '/books', label: 'Books' },
  { href: '/books/a-to-z', label: 'Books A to Z' },
  { href: '/narrators', label: 'Narrators' },
  { href: '/authors', label: 'Authors' },
  { href: '/guides', label: 'Guides' },
  { href: '/blog', label: 'Blog' },
  { href: '/compare', label: 'Compare' },
];
const legal = [
  { href: '/about', label: 'About' },
  { href: '/how-we-review', label: 'How we review' },
  { href: '/editorial-policy', label: 'Editorial policy' },
  { href: '/affiliate-disclosure', label: 'Affiliate disclosure' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/cookies', label: 'Cookies' },
  { href: '/partners', label: 'For partners' },
  { href: '/contact', label: 'Contact' },
];

export async function Footer() {
  const year = await getCurrentYear();
  const address = isPlaceholder(site.mailingAddress) ? null : site.mailingAddress;
  return (
    <footer className="sheet mb-3 mt-3 md:mb-4 md:mt-4">
      <div className="container-site pb-10 pt-14 md:pt-16">
        <div className="flex flex-col items-center justify-between gap-5 md:flex-row">
          <Link href="/" aria-label={`${siteName} home`} className="rounded-lg"><LogoMark size={44} /></Link>
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-2">
            {top.map((l) => (
              <li key={l.href}><Link href={l.href} className="text-sm font-medium text-ink hover:underline hover:decoration-primary hover:decoration-2 hover:underline-offset-4">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Giant wordmark with shapes resting on the hairline above it (ref 2) */}
        <div className="mt-14 md:mt-20" aria-hidden>
          <div className="flex items-end justify-center gap-3 md:gap-5">
            <GenreShape shape="hexagon" color="primary" size={46} />
            <GenreShape shape="flower" color="lavender" size={54} />
            <GenreShape shape="pill" color="peach" size={50} />
            <GenreShape shape="roundsquare" color="butter" size={44} />
            <GenreShape shape="starblob" color="pink" size={52} />
          </div>
          <div className="hairline" />
          <svg viewBox="0 0 1000 158" className="mt-2 w-full" role="presentation">
            <text
              x="500" y="118" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs"
              style={{ fontFamily: 'var(--font-google-sans)', fontWeight: 500, fontSize: 138, letterSpacing: '-0.04em' }}
              fill="#111"
            >
              {siteName}
            </text>
          </svg>
        </div>

        <div className="hairline mt-8" />
        <nav aria-label="Site information" className="mt-6">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {legal.map((l) => (
              <li key={l.href}><Link href={l.href} className="t-micro text-ink-2 hover:text-ink">{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
          <p className="t-small text-muted">
            © {year} {siteName}. Independent and reader supported.
            {address && <><br />{address}</>}
          </p>
          {site.social.length > 0 && (
            <ul className="flex gap-2">
              {site.social.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener me" className="icon-btn text-[11px] font-semibold" aria-label={s.label}>
                    {s.label.slice(0, 2)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mx-auto mt-6 max-w-[70ch] text-center text-[12px] leading-relaxed text-muted">
          Some links on this site are affiliate links. If you start a trial or buy through them we may earn a commission,
          at no extra cost to you. It never changes our verdicts. <Link href="/affiliate-disclosure" className="underline underline-offset-2">Read the disclosure</Link>.
          <br />As an Amazon Associate I earn from qualifying purchases.
        </p>
      </div>
    </footer>
  );
}
