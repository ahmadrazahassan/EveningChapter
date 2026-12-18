import { Disclosure } from '@/components/content/AffiliateButton';
import { AudibleButton, AudibleNote } from '@/components/content/AudibleCta';
import { ButtonLink } from '@/components/ui/Button';
import { formatMonthYear } from '@/lib/format';

/** Words and three buttons, straight on the page background. The books start further down. */
export function Hero({ updated }: { updated: string }) {
  return (
    <div className="text-center">
      <span className="chip chip-dot">Updated {formatMonthYear(updated)}</span>
      <h1 className="t-display mx-auto mt-7 max-w-[13ch]">Find your next great listen.</h1>
      <p className="mx-auto mt-7 max-w-[44ch] text-[17px] text-muted md:text-lg">
        Plain English reviews of Audiobooks.com, Audible, Spotify, Storytel and more, plus the books we think are worth
        your hours. Every price on this site shows the day we checked it.
      </p>
      <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <AudibleButton placement="home_hero" size="lg" />
        <ButtonLink href="/compare" variant="light" size="lg">Compare audiobook apps</ButtonLink>
        <ButtonLink href="/books" variant="light" size="lg">Read book reviews</ButtonLink>
      </div>
      <AudibleNote className="mt-5 text-muted" />
      <Disclosure className="mx-auto mt-1.5 max-w-[46ch] md:max-w-none" />
    </div>
  );
}
