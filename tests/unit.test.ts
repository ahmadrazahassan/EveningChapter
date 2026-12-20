import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ABC_TRACKER, abcAffiliateId, audiobooksComDestination, buildDestination, directLink, isAllowedUrl } from '../lib/affiliate';
import { lintText } from '../lib/copy-lint';
import { isPriceStale, toPlanView } from '../lib/data/rules';
import { criterionWeights, overallBookScore, overallServiceScore } from '../lib/score';
import { hashIp, signToken, verifyToken } from '../lib/security';
import { narratorLine } from '../lib/format';

describe('copy lint', () => {
  it('flags dashes, hyphens, banned words and emoji', () => {
    expect(lintText('A 30-day trial').map((i) => i.rule)).toContain('hyphen');
    expect(lintText('Good — really').map((i) => i.rule)).toContain('dash');
    expect(lintText('A seamless app').map((i) => i.rule)).toContain('banned');
    expect(lintText('Nice \u{1F600}').map((i) => i.rule)).toContain('emoji');
  });
  it('ignores urls, list bullets, links and allowlisted words', () => {
    expect(lintText('- see https://example.com/a-b and [x](/compare/a-vs-b)')).toEqual([]);
    expect(lintText('Works over Wi-Fi', ['Wi-Fi'])).toEqual([]);
    expect(lintText('© 2026 Site')).toEqual([]);
  });
});

describe('scores', () => {
  it('weights add up to 100%', () => {
    const total = Object.values(criterionWeights).reduce((s, c) => s + c.weight, 0);
    expect(total).toBeCloseTo(1, 10);
  });
  it('matches the published method', () => {
    const scores = [
      { criterion: 'value' as const, score: 4 }, { criterion: 'catalog' as const, score: 4 },
      { criterion: 'app' as const, score: 4 }, { criterion: 'flexibility' as const, score: 4 },
      { criterion: 'trial' as const, score: 4.5 }, { criterion: 'extras' as const, score: 4 },
    ];
    expect(overallServiceScore(scores)).toBe(4.1);
    expect(overallServiceScore(scores.slice(0, 5))).toBeNull();
    expect(overallBookScore(5, 4, 3)).toBe(4.2);
    expect(overallBookScore(4.5, null, null)).toBe(4.5);
    expect(overallBookScore(null, null, null)).toBeNull();
  });
});

describe('stale prices', () => {
  const now = Date.parse('2026-12-07');
  it('hides prices older than 45 days or never verified', () => {
    expect(isPriceStale('2026-12-01', now)).toBe(false);
    expect(isPriceStale('2026-10-01', now)).toBe(true);
    expect(isPriceStale(null, now)).toBe(true);
    const view = toPlanView({ id: 'p', serviceId: 's', name: 'x', priceCents: 1495, currency: 'USD', billingPeriod: 'month', region: 'US', creditsPerPeriod: 1, listeningHours: null, includes: [], sourceUrl: 'https://example.com', verifiedAt: '2026-09-01', sortOrder: 1 }, now);
    expect(view.displayPriceCents).toBeNull();
  });
});

describe('tokens and hashing', () => {
  it('signs and verifies stateless tokens, bound to their purpose', () => {
    const t = signToken('unsubscribe', { e: 'reader@example.com' });
    expect(verifyToken<{ e: string }>('unsubscribe', t)?.e).toBe('reader@example.com');
    expect(verifyToken('confirm', t)).toBeNull();
    expect(verifyToken('unsubscribe', t.slice(0, -2) + 'xx')).toBeNull();
    expect(verifyToken('unsubscribe', 'garbage')).toBeNull();
  });
  it('rotates IP hashes daily and never returns the raw IP', () => {
    const a = hashIp('1.2.3.4', '2026-12-07');
    expect(a).not.toContain('1.2.3.4');
    expect(a).not.toBe(hashIp('1.2.3.4', '2026-12-08'));
  });
});

describe('affiliate redirect', () => {
  it('links straight to Amazon for Audible and keeps every other service on /go', () => {
    expect(directLink('audible')).toMatch(/^https:\/\/(amzn\.to|www\.amazon\.com)\//);
    expect(directLink('audiobooks-com')).toBeNull();
    expect(directLink(null)).toBeNull();
  });
  const hosts = ['partner.example'];
  it('allows only https hosts on the allowlist', () => {
    expect(isAllowedUrl('https://track.partner.example/x', hosts)).toBe(true);
    expect(isAllowedUrl('http://partner.example', hosts)).toBe(false);
    expect(isAllowedUrl('https://evil.example', hosts)).toBe(false);
  });
  it('falls back to the destination when a deep link is not allowed', () => {
    const base = { destinationUrl: 'https://www.audiobooks.com/', bookUrl: 'https://www.audiobooks.com/audiobook/x', hosts };
    expect(buildDestination({ ...base, deepLinkTemplate: null })).toBe(base.bookUrl);
    expect(buildDestination({ ...base, bookUrl: 'https://evil.example/x', deepLinkTemplate: null })).toBe(base.destinationUrl);
    expect(buildDestination({ ...base, deepLinkTemplate: 'https://evil.example/?u={url}' })).toBe(base.destinationUrl);
    expect(buildDestination({ ...base, deepLinkTemplate: 'https://track.partner.example/?u={url}' })).toContain('track.partner.example');
  });
});

describe('Audiobooks.com links', () => {
  const fallbackUrl = 'https://www.audiobooks.com/signup';
  const bookUrl = 'https://www.audiobooks.com/audiobook/storm-of-swords/135994';
  it('goes straight to the book or the trial page while there is no affiliate ID', () => {
    expect(audiobooksComDestination({ bookUrl, fallbackUrl, affiliateId: null })).toBe(bookUrl);
    expect(audiobooksComDestination({ bookUrl: null, fallbackUrl, affiliateId: null })).toBe(fallbackUrl);
    expect(audiobooksComDestination({ bookUrl: 'https://evil.example/x', fallbackUrl, affiliateId: null })).toBe(fallbackUrl);
  });
  it('wraps the address in the Post Affiliate Pro link once an ID is set', () => {
    const url = new URL(audiobooksComDestination({ bookUrl, fallbackUrl, affiliateId: 'abc123' }));
    expect(`${url.origin}${url.pathname}`).toBe(ABC_TRACKER);
    expect(url.searchParams.get('a_aid')).toBe('abc123');
    expect(url.searchParams.get('desturl')).toBe(bookUrl);
  });
  it('ignores an empty or malformed ID', () => {
    expect(abcAffiliateId('')).toBeNull();
    expect(abcAffiliateId('  ')).toBeNull();
    expect(abcAffiliateId('a&b=c')).toBeNull();
    expect(abcAffiliateId(' 5f2e9a1c ')).toBe('5f2e9a1c');
  });
});

describe('security boundaries', () => {
  it('never imports server only modules from a client component', () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = path.join(d, n);
        if (statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|jsx?)$/.test(p)) files.push(p);
      }
    };
    walk(path.join(process.cwd(), 'app'));
    walk(path.join(process.cwd(), 'components'));
    const offenders = files.filter((f) => {
      const src = readFileSync(f, 'utf8');
      return /^['"]use client['"]/m.test(src) && /lib\/(email|newsletter|rate-limit)['"]/.test(src);
    });
    expect(offenders).toEqual([]);
  });
});

describe('narratorLine', () => {
  it('reads naturally for one voice, many voices and a full cast', () => {
    expect(narratorLine(['Rebecca Lowman'])).toBe('Rebecca Lowman');
    expect(narratorLine(['Jenna Lamia', 'January LaVoy'])).toBe('Jenna Lamia and January LaVoy');
    expect(narratorLine(['Judy Greer', 'Stephen Root', 'MacLeod Andrews'])).toBe('Judy Greer and others');
    expect(narratorLine(['Full cast'])).toBe('a full cast');
    expect(narratorLine(['Nick Offerman', 'David Sedaris', 'George Saunders', 'Full cast'])).toBe('Nick Offerman, David Sedaris and a full cast');
    expect(narratorLine(['Nick Offerman', 'David Sedaris', 'George Saunders', 'Full cast'], { short: false })).toBe('Nick Offerman, David Sedaris, George Saunders and a full cast');
  });
});
