import { readFileSync } from 'node:fs';
import path from 'node:path';
import { formatDate } from './format';
import { isPlaceholder, site, siteName } from '@/site.config';

/** Trust pages live in content/pages/*.md. Tokens like {{siteName}} are filled from site.config.ts. */
export function readPage(slug: string): string {
  return readFileSync(path.join(process.cwd(), 'content', 'pages', `${slug}.md`), 'utf8');
}

const show = (v: string, label: string) => (isPlaceholder(v) ? `[${label} missing: set it in site.config.ts]` : v);

export function pageVars(): Record<string, string> {
  return {
    siteName,
    contactEmail: show(site.contactEmail, 'contact email'),
    mailingAddress: show(site.mailingAddress, 'mailing address'),
    authorName: show(site.author.name, 'editor name'),
    domain: show(site.domain, 'domain'),
    replyTime: isPlaceholder(site.replyTime) ? 'within a few working days' : site.replyTime,
    programs: site.affiliatePrograms.length ? site.affiliatePrograms.join(', ') : 'none yet. We will list each program here as soon as we join it',
    lastUpdated: formatDate('2026-12-18'),
  };
}
