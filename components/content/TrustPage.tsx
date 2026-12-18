import type { ReactNode } from 'react';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown } from '@/components/content/Markdown';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { breadcrumbLd } from '@/lib/jsonld';
import { pageVars, readPage } from '@/lib/pages';

export function TrustPage({ slug, title, intro, eyebrow, aside, children, extraVars }: {
  slug: string; title: string; intro?: string; eyebrow?: string; aside?: ReactNode; children?: ReactNode; extraVars?: Record<string, string>;
}) {
  const vars = { ...pageVars(), ...extraVars };
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: title, path: `/${slug}` }])} />
      <TopSheet>
        <div className="mx-auto max-w-[760px] text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />
          {eyebrow && <span className="chip mt-8">{eyebrow}</span>}
          <h1 className="t-h1 mt-6">{title}</h1>
          {intro && <p className="mx-auto mt-5 max-w-[52ch] text-[17px] text-muted md:text-lg">{intro}</p>}
          <p className="t-micro mt-6 text-muted">Last updated {vars.lastUpdated}</p>
        </div>
        {aside && <div className="mx-auto mt-12 max-w-[760px]">{aside}</div>}
      </TopSheet>
      <Section tight>
        <article className="rounded-[32px] bg-white px-5 py-12 md:px-10 md:py-16">
          <Markdown vars={vars}>{readPage(slug)}</Markdown>
          {children}
        </article>
      </Section>
    </>
  );
}
