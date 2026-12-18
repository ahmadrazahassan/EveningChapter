import type { ReactNode } from 'react';
import { Illustration } from '@/components/illustrations/Illustration';
import { TopSheet } from '@/components/layout/TopSheet';

/** Small centered page with a character and one clear next step (newsletter flow). */
export function MessagePage({ title, children, art = { kind: 'square', color: 'yellow', book: true } }: {
  title: string; children: ReactNode; art?: Parameters<typeof Illustration>[0]['fallback'];
}) {
  return (
    <TopSheet className="min-h-[60vh]">
      <div className="mx-auto max-w-[560px] text-center">
        <Illustration src="/images/newsletter.png" className="mx-auto h-[150px] w-auto" sizes="160px" fallback={{ ...art, size: 130 }} />
        <h1 className="t-h1 mt-6">{title}</h1>
        <div className="mt-5 space-y-6 text-[17px] text-muted">{children}</div>
      </div>
    </TopSheet>
  );
}
