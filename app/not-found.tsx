import { NewsletterSection } from '@/components/content/NewsletterSection';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import SiteNotFound from './(site)/not-found';

/** Unmatched URLs render outside the (site) group, so this adds the site chrome back. */
export default function RootNotFound() {
  return (
    <div className="relative pt-3 md:pt-4">
      <Header />
      <main id="main"><SiteNotFound /></main>
      <NewsletterSection />
      <Footer />
    </div>
  );
}
