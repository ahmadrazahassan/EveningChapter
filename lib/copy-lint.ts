/**
 * Copy rules shared by `npm run lint:copy` and the admin editors.
 * No dashes in prose, no AI filler words, no emoji, no lorem ipsum.
 */

export const bannedPhrases = [
  'delve', 'elevate', 'unleash', 'unlock', 'unlocking', 'seamless', 'seamlessly', 'embark', 'tapestry', 'realm',
  'testament', 'game changer', 'revolutionize', 'cutting edge', 'harness', 'leverage', 'robust', 'immersive experience',
  'world of audiobooks', 'treasure trove', 'plethora', 'myriad', 'boasts', 'nestled', 'vibrant', 'bustling',
  "it's worth noting", 'furthermore', 'moreover', 'in conclusion', "in today's", 'look no further', "whether you're a",
  'dive into', 'dive in', 'navigate the', 'landscape', 'ever evolving', 'unparalleled', 'top notch', 'second to none',
  'curated selection', "we've got you covered", 'say goodbye to', 'ready to', 'discover the magic', 'journey',
  'lorem', 'ipsum',
];

export type LintIssue = { rule: 'dash' | 'hyphen' | 'banned' | 'emoji' | 'exclamation'; match: string; index: number };

// Pictographs, but not the copyright, registered and trademark signs.
const emojiRe = /(?![©®™])\p{Extended_Pictographic}/u;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bannedRe = new RegExp(`\\b(${bannedPhrases.map(escapeRe).join('|')})\\b`, 'gi');

/** Strip things where hyphens are legitimate: URLs, paths, slugs in links, code, ISBNs, token names. */
function mask(text: string, allow: string[]): string {
  let t = text
    .replace(/`[^`]*`/g, (m) => ' '.repeat(m.length))
    .replace(/\]\([^)]*\)/g, (m) => ' '.repeat(m.length))
    .replace(/https?:\/\/\S+/g, (m) => ' '.repeat(m.length))
    .replace(/(^|\s)\/[\w\-/?=&.#]+/g, (m) => ' '.repeat(m.length))
    .replace(/\b97[89][-\d]{10,17}\b/g, (m) => ' '.repeat(m.length))
    .replace(/\{\{[^}]*\}\}/g, (m) => ' '.repeat(m.length))
    .replace(/<!--[\s\S]*?-->/g, (m) => ' '.repeat(m.length))
    .replace(/^(\s*)[-*+](?= )/gm, (m) => ' '.repeat(m.length)); // Markdown list bullets
  for (const a of allow) {
    if (!a) continue;
    t = t.replace(new RegExp(escapeRe(a), 'gi'), (m) => ' '.repeat(m.length));
  }
  return t;
}

export function lintText(text: string, allow: string[] = []): LintIssue[] {
  const issues: LintIssue[] = [];
  const t = mask(text, allow);
  for (const m of t.matchAll(/[—–]/g)) issues.push({ rule: 'dash', match: m[0], index: m.index! });
  for (const m of t.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (d) => ' '.repeat(d.length)).matchAll(/[A-Za-z0-9]-[A-Za-z0-9]/g)) {
    issues.push({ rule: 'hyphen', match: m[0], index: m.index! });
  }
  for (const m of t.matchAll(/(^|\s)-(\s)/g)) issues.push({ rule: 'dash', match: ' - ', index: m.index! });
  for (const m of t.matchAll(bannedRe)) issues.push({ rule: 'banned', match: m[0], index: m.index! });
  for (const m of t.matchAll(new RegExp(emojiRe, 'gu'))) issues.push({ rule: 'emoji', match: m[0], index: m.index! });
  return issues;
}

export function describe(issue: LintIssue): string {
  switch (issue.rule) {
    case 'dash': return `Dash "${issue.match.trim()}": rephrase without dashes`;
    case 'hyphen': return `Hyphen in "${issue.match}": write it as two words or one`;
    case 'banned': return `Banned phrase "${issue.match}"`;
    case 'emoji': return 'Emoji are not used in site copy';
    default: return issue.match;
  }
}
