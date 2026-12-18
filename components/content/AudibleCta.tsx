import Link from 'next/link';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { Illustration } from '@/components/illustrations/Illustration';
import { directLink } from '@/lib/affiliate';

type ButtonProps = { placement: string; label?: string; size?: 'sm' | 'md' | 'lg'; variant?: 'primary' | 'dark' | 'light'; className?: string };

/** The Audible button. Always put an AudibleNote next to it: the link pays us. */
export function AudibleButton({ placement, label = 'Browse audiobooks on Audible', size = 'md', variant = 'primary', className = '' }: ButtonProps) {
  const href = directLink('audible');
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored nofollow noopener"
      className={`btn btn-${variant} ${size !== 'md' ? `btn-${size}` : ''} ${className}`}
      data-placement={placement}
    >
      {label}
      <ArrowUpRight size={18} weight="bold" aria-hidden />
    </a>
  );
}

/** Says that the Audible button is an affiliate link and where it goes. */
export function AudibleNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[12px] leading-snug ${className}`}>
      Audible button: <Link href="/affiliate-disclosure" prefetch={false} className="underline underline-offset-2 hover:text-ink">affiliate link</Link>, opens Amazon.
    </p>
  );
}

/** A wide butter colored band with one Audible button, for the end of a page. */
export function AudibleBand({ placement, title, text }: { placement: string; title: string; text: string }) {
  return (
    <section aria-label="Audible" className="container-site py-10 md:py-14">
      <div className="flex flex-col items-center rounded-[32px] bg-butter px-6 pb-10 pt-8 text-center md:px-12 md:pb-14 md:pt-10">
        <Illustration src="/images/service-audible.png" className="h-[150px] w-auto md:h-[180px]" sizes="200px" fallback={{ kind: 'flower', color: 'coral', book: true, size: 150 }} />
        <h2 className="t-h2 mt-5 max-w-[18ch]">{title}</h2>
        <p className="mt-4 max-w-[46ch] text-[17px] text-ink-2">{text}</p>
        <AudibleButton placement={placement} size="lg" className="mt-8" />
        <AudibleNote className="mt-3 text-ink-2" />
      </div>
    </section>
  );
}
