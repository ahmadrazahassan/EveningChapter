import { NewsletterSection } from '@/components/content/NewsletterSection';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { newsletterReady, previewMode } from '@/lib/env';

export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="relative pt-3 md:pt-4">
      {previewMode && (
        <p className="fixed bottom-3 left-3 z-50 rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-white">
          Preview mode: drafts are visible
        </p>
      )}
      <Header />
      <main id="main">{children}</main>
      {newsletterReady && <NewsletterSection />}
      <Footer />
    </div>
  );
}
