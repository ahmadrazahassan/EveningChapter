import { ContactForm } from '@/components/content/ContactForm';
import { TrustPage } from '@/components/content/TrustPage';
import { Illustration } from '@/components/illustrations/Illustration';
import { emailReady } from '@/lib/env';
import { pageMeta } from '@/lib/seo';
import { site } from '@/site.config';

export const metadata = pageMeta({
  title: 'Contact us',
  description: 'Email us about corrections, partnerships, upcoming audiobooks or which app to choose. A person reads every message.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <TrustPage
      slug="contact"
      title="Contact us"
      intro="Corrections, partnerships, upcoming audiobooks or a question about which app to choose. A person reads every message."
      aside={
        <div className="grid items-stretch gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[24px] border border-line-soft p-6 md:p-8">
            {emailReady ? <ContactForm /> : (
              <div className="flex h-full flex-col justify-center text-center">
                <p className="t-micro text-muted">Write to us</p>
                <a href={`mailto:${site.contactEmail}`} className="mt-3 break-all font-display text-2xl font-semibold text-ink underline decoration-primary decoration-2 underline-offset-4">{site.contactEmail}</a>
                <p className="t-small mx-auto mt-4 max-w-[36ch] text-muted">Corrections, questions and partnership enquiries all go to this address. A person reads every message.</p>
              </div>
            )}
          </div>
          <div className="flex items-end justify-center overflow-hidden rounded-[24px] bg-sky">
            <Illustration src="/images/contact.png" className="h-[85%] max-h-[300px] w-auto" sizes="300px" fallback={{ kind: 'star', color: 'orange', size: 170 }} />
          </div>
        </div>
      }
    />
  );
}
