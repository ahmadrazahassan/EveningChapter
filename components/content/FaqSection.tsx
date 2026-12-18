import Link from 'next/link';
import { Accordion } from '@/components/ui/Accordion';
import { faqLd } from '@/lib/jsonld';
import type { Faq } from '@/lib/schemas';
import { JsonLd } from './JsonLd';

export function FaqList({ faqs, withJsonLd = true }: { faqs: Faq[]; withJsonLd?: boolean }) {
  if (!faqs.length) return null;
  return (
    <>
      <Accordion
        items={faqs.map((f) => ({
          id: f.id,
          title: f.question,
          content: (
            <p>
              {f.answer}{' '}
              {f.linkHref && (
                <Link href={f.linkHref} className="link whitespace-nowrap">
                  Read more
                </Link>
              )}
            </p>
          ),
        }))}
      />
      {withJsonLd && <JsonLd data={faqLd(faqs)} />}
    </>
  );
}
