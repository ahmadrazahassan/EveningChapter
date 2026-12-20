import { Illustration } from '@/components/illustrations/Illustration';
import { isPlaceholder, site } from '@/site.config';
import { NewsletterForm } from './NewsletterForm';

/** Ref 1 form on grey, centered. Appears above the footer on every public page. */
export function NewsletterSection() {
  // OWNER_CONFIRM: the schedule comes from site.config.ts
  const schedule = isPlaceholder(site.newsletterSchedule) ? 'every Friday' : site.newsletterSchedule;
  const day = schedule.replace(/^every\s+/i, '');
  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className="scroll-mt-24">
      <div className="container-site py-20 text-center md:py-28">
        <Illustration
          src="/images/newsletter.png"
          className="mx-auto h-[150px] w-auto"
          sizes="160px"
          fallback={{ kind: 'square', color: 'yellow', book: true, size: 130 }}
        />
        <h2 id="newsletter-title" className="t-h2 mx-auto mt-6 max-w-[16ch]">
          One good listen, every {day}.
        </h2>
        <p className="mx-auto mt-5 max-w-[44ch] text-[17px] text-muted">
          A short email with one audiobook worth your time and any price changes we spotted. Unsubscribe with one click.
        </p>
        <NewsletterForm />
      </div>
    </section>
  );
}
