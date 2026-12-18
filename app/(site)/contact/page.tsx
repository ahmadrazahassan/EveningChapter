import { ContactForm } from '@/components/content/ContactForm';
import { TrustPage } from '@/components/content/TrustPage';
import { Illustration } from '@/components/illustrations/Illustration';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Contact us',
  description: 'Corrections, questions and partnership enquiries. We read every message.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <TrustPage
      slug="contact"
      title="Contact us"
      intro="Spotted a mistake, a price change or have a question? We read every message."
      aside={
        <div className="grid items-stretch gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[24px] border border-line-soft p-6 md:p-8"><ContactForm /></div>
          <div className="flex items-end justify-center overflow-hidden rounded-[24px] bg-sky">
            <Illustration src="/images/contact.png" className="h-[85%] max-h-[300px] w-auto" sizes="300px" fallback={{ kind: 'star', color: 'orange', size: 170 }} />
          </div>
        </div>
      }
    />
  );
}
