import Link from 'next/link';
import { EnvelopeSimple, MagnifyingGlass } from '@phosphor-icons/react/dist/ssr';
import { AudibleButton, AudibleNote } from '@/components/content/AudibleCta';
import { LogoMark } from '@/components/illustrations/Logo';
import { newsletterReady } from '@/lib/env';
import { siteName } from '@/site.config';
import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';
import { StickyHeader } from './StickyHeader';

export const navItems = [
  { href: '/reviews', label: 'App reviews' },
  { href: '/books', label: 'Books' },
  { href: '/guides', label: 'Guides' },
  { href: '/blog', label: 'Blog' },
  { href: '/compare', label: 'Compare' },
  { href: '/about', label: 'About' },
];

export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-lg" aria-label={`${siteName} home`}>
      <LogoMark size={small ? 30 : 34} />
      <span className={`whitespace-nowrap font-display font-semibold tracking-[-0.02em] text-ink ${small ? 'text-[15px] min-[360px]:text-[17px]' : 'text-[15px] min-[360px]:text-[17px] sm:text-[19px]'}`}>{siteName}</span>
    </Link>
  );
}

function Actions() {
  return (
    <div className="flex shrink-0 items-center gap-2 min-[360px]:gap-2.5">
      <Link href="/search" className="icon-btn" aria-label="Search">
        <MagnifyingGlass size={18} />
      </Link>
      {newsletterReady && (
        <a href="#newsletter" className="btn btn-light btn-sm hidden min-[900px]:inline-flex">
          <EnvelopeSimple size={17} aria-hidden /> Newsletter
        </a>
      )}
      <MobileMenu
        items={navItems}
        newsletter={newsletterReady}
        cta={<><AudibleButton placement="menu" className="w-full" /><AudibleNote className="mt-2 text-center text-muted" /></>}
      />
    </div>
  );
}

/** Sits over the top of the opening block on every page, so it reads as part of it. */
export function Header() {
  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-50 rounded-full bg-ink px-4 py-2 text-sm text-white">
        Skip to content
      </a>
      <header className="absolute inset-x-0 top-0 z-30 md:top-2">
        <div className="container-site flex h-[76px] items-center justify-between gap-3 min-[360px]:gap-6 md:h-[88px]">
          <Brand />
          <NavLinks items={navItems} />
          <Actions />
        </div>
      </header>
      <StickyHeader>
        <div className="container-site flex h-16 items-center justify-between gap-3 min-[360px]:gap-6">
          <Brand small />
          <NavLinks items={navItems} />
          <Actions />
        </div>
      </StickyHeader>
    </>
  );
}
