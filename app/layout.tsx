import type { Metadata, Viewport } from 'next';
import { Google_Sans, Inter } from 'next/font/google';
import { SiteAnalytics } from '@/components/layout/SiteAnalytics';
import { site, siteName, siteUrl } from '@/site.config';
import './globals.css';

const googleSans = Google_Sans({
  variable: '--font-google-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${siteName}: ${site.tagline}`, template: `%s | ${siteName}` },
  description:
    'Plain English reviews of Audiobooks.com, Audible, Spotify, Storytel and more, plus audiobooks worth your time. Every price shows the day we checked it.',
  applicationName: siteName,
  openGraph: { type: 'website', siteName, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
  ...(Object.values(site.verification).some(Boolean)
    ? { verification: { google: site.verification.google || undefined, other: site.verification.bing ? { 'msvalidate.01': site.verification.bing } : {} } }
    : {}),
};

export const viewport: Viewport = { themeColor: '#F1F1F1', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${googleSans.variable} ${inter.variable} antialiased`}>
      <body className="min-h-screen">
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
