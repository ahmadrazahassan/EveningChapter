import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react/dist/ssr';

type Variant = 'primary' | 'dark' | 'light';
type Size = 'sm' | 'md' | 'lg';

const cls = (variant: Variant, size: Size, extra?: string) =>
  ['btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, extra].filter(Boolean).join(' ');

type Common = { variant?: Variant; size?: Size; icon?: 'internal' | 'outbound' | 'none'; children: ReactNode; className?: string };

function Trailing({ icon }: { icon: Common['icon'] }) {
  if (icon === 'internal') return <ArrowRight size={18} weight="bold" aria-hidden />;
  if (icon === 'outbound') return <ArrowUpRight size={18} weight="bold" aria-hidden />;
  return null;
}

/** Internal navigation button. */
export function ButtonLink({
  href, variant = 'light', size = 'md', icon = 'internal', children, className, ...rest
}: Common & { href: string } & Omit<ComponentProps<typeof Link>, 'href' | 'className' | 'children'>) {
  return (
    <Link href={href} className={cls(variant, size, className)} {...rest}>
      {children}
      <Trailing icon={icon} />
    </Link>
  );
}

/** Plain outbound link button (non affiliate). Opens in a new tab. */
export function ExternalButton({
  href, variant = 'light', size = 'md', children, className, rel = 'noopener',
}: Common & { href: string; rel?: string }) {
  return (
    <a href={href} target="_blank" rel={rel} className={cls(variant, size, className)}>
      {children}
      <Trailing icon="outbound" />
    </a>
  );
}

export function Button({
  variant = 'light', size = 'md', icon = 'none', children, className, ...rest
}: Common & Omit<ComponentProps<'button'>, 'className' | 'children'>) {
  return (
    <button className={cls(variant, size, className)} {...rest}>
      {children}
      <Trailing icon={icon} />
    </button>
  );
}
