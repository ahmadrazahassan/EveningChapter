'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { DotsThree, EnvelopeSimple, X } from '@phosphor-icons/react';

const legal = [
  { href: '/how-we-review', label: 'How we review' },
  { href: '/affiliate-disclosure', label: 'Affiliate disclosure' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/contact', label: 'Contact' },
];

export function MobileMenu({ items, cta, newsletter = true }: { items: { href: string; label: string }[]; cta?: ReactNode; newsletter?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="btn btn-light btn-sm min-[900px]:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <span className="max-[359px]:sr-only">Menu</span> <DotsThree size={18} weight="bold" aria-hidden />
      </button>
      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 bg-bg p-3">
          <div className="flex h-full flex-col overflow-y-auto rounded-[32px] bg-white px-6 pb-8 pt-5">
            <div className="flex items-center justify-between">
              <span className="t-micro text-muted">Menu</span>
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)} autoFocus>
                <X size={18} />
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-6">
              <ul className="space-y-2">
                <li><Link href="/" onClick={close} className="font-display text-[32px] font-semibold leading-tight tracking-[-0.03em] text-ink">Home</Link></li>
                {items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={close} className="font-display text-[32px] font-semibold leading-tight tracking-[-0.03em] text-ink">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto space-y-5 pt-6">
              {cta && <div>{cta}</div>}
              {newsletter && (
                <a href="#newsletter" onClick={() => setOpen(false)} className="btn btn-dark w-full">
                  <EnvelopeSimple size={18} aria-hidden /> Get the newsletter
                </a>
              )}
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {legal.map((l) => (
                  <li key={l.href}><Link href={l.href} onClick={close} className="t-micro text-muted">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
