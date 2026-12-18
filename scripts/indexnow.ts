/**
 * Tells Bing, Yandex, Seznam and Naver about new and changed pages through IndexNow.
 * (Google does not take part. For Google, submit the sitemap in Search Console.)
 *
 *   npm run indexnow                 shows what would be sent
 *   npm run indexnow -- --send       sends it, after the site is live on its own domain
 *   npm run indexnow -- --send --since=2027-01-05   only pages changed since that day
 */
import { readFileSync } from 'node:fs';
import { isPlaceholder, site, siteUrl } from '../site.config';

const send = process.argv.includes('--send');
const since = process.argv.find((a) => a.startsWith('--since='))?.slice(8) ?? '0000-00-00';

async function main() {
  if (isPlaceholder(site.domain)) {
    console.log('Set `domain` in site.config.ts first. IndexNow only accepts pages of a live domain.');
    process.exit(1);
  }

  const key = readFileSync('public/indexnow.txt', 'utf8').trim();
  const keyLocation = `${siteUrl}/indexnow.txt`;
  const live = await fetch(keyLocation).then((r) => (r.ok ? r.text() : '')).catch(() => '');
  if (live.trim() !== key) {
    console.log(`${keyLocation} does not show the key yet. Deploy the site, then try again.`);
    process.exit(1);
  }

  const xml = await (await fetch(`${siteUrl}/sitemap.xml`)).text();
  const urlList = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)]
    .filter((m) => (m[0].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? '9999').slice(0, 10) >= since)
    .map((m) => m[1]);

  console.log(`${urlList.length} pages${send ? '' : ' would be sent. Add --send to send them.'}`);
  if (send && urlList.length) {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(siteUrl).host, key, keyLocation, urlList }),
    });
    console.log(res.ok ? 'Accepted.' : `Refused with status ${res.status}: ${await res.text()}`);
    process.exit(res.ok ? 0 : 1);
  }
}

void main();
