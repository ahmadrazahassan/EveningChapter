import { Illustration } from '@/components/illustrations/Illustration';
import { TopSheet } from '@/components/layout/TopSheet';
import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <TopSheet className="min-h-[70vh]">
      <div className="text-center">
        <div className="mx-auto flex h-[220px] max-w-[420px] items-end justify-center">
          <Illustration src="/images/404-shelf.png" width={1536} height={1024} className="h-full w-auto" sizes="420px" fallback={{ kind: 'round', color: 'blue', size: 170 }} />
        </div>
        <p className="t-micro mt-8 text-muted">Error 404</p>
        <h1 className="t-h1 mx-auto mt-3 max-w-[16ch]">This page wandered off the shelf.</h1>
        <p className="mx-auto mt-5 max-w-[44ch] text-muted">The link may be old, or the page may have moved. These are good places to start again.</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary">Back to the home page</ButtonLink>
          <ButtonLink href="/search" variant="light">Search the site</ButtonLink>
        </div>
      </div>
    </TopSheet>
  );
}
