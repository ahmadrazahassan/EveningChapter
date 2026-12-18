import type { ReactNode } from 'react';

/** A page section. `sheet` puts it on its own white rounded sheet; otherwise it sits on grey. */
export function Section({
  children, sheet = false, id, className = '', labelledBy, tight = false,
}: { children: ReactNode; sheet?: boolean; id?: string; className?: string; labelledBy?: string; tight?: boolean }) {
  const inner = <div className={`container-site ${tight ? 'py-14 md:py-20' : 'section-pad'}`}>{children}</div>;
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${sheet ? 'sheet my-3 md:my-4' : ''} ${className}`}>
      {inner}
    </section>
  );
}

export function SectionHeader({
  eyebrow, title, intro, id, as: Tag = 'h2', className = '', children,
}: { eyebrow?: string; title: ReactNode; intro?: ReactNode; id?: string; as?: 'h1' | 'h2'; className?: string; children?: ReactNode }) {
  return (
    <header className={`mx-auto mb-12 max-w-[760px] text-center md:mb-16 ${className}`}>
      {eyebrow && <span className="chip chip-white mb-5">{eyebrow}</span>}
      <Tag id={id} className={Tag === 'h1' ? 't-h1' : 't-h2'}>{title}</Tag>
      {intro && <p className="mx-auto mt-5 max-w-[44ch] text-[17px] text-muted md:text-lg">{intro}</p>}
      {children}
    </header>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="t-micro text-muted">
      <ol className="flex flex-wrap items-center justify-center gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {item.href ? <a href={item.href} className="hover:text-ink">{item.label}</a> : <span aria-current="page" className="text-ink">{item.label}</span>}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
