import { ogCard, ogSize } from '@/lib/og';
import { site, siteName } from '@/site.config';

export const alt = `${siteName}: ${site.tagline}`;
export const size = ogSize;
export const contentType = 'image/png';

export default function OgImage() {
  return ogCard({ eyebrow: 'Audiobook apps and books, reviewed', title: site.tagline, coverPath: null });
}
