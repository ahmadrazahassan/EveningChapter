/**
 * Copy linter: fails on dashes, hyphenated prose, banned phrases and emoji in anything
 * a visitor can read. Scans seed JSON text, Markdown bodies and pages, and JSX text plus
 * user visible props in app/ and components/ (via the TypeScript compiler API).
 *
 * Run: npm run lint:copy
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, lintText } from '../lib/copy-lint';

const root = process.cwd();
const allow = readFileSync(path.join(root, 'content', 'copy-allowlist.txt'), 'utf8')
  .split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

type Hit = { file: string; line: number; message: string; excerpt: string };
const hits: Hit[] = [];

function walk(dir: string, exts: string[], out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out;
}

const lineOf = (text: string, index: number) => text.slice(0, index).split('\n').length;

function check(file: string, text: string, baseLine = 1, offsetText?: string) {
  for (const issue of lintText(text, allow)) {
    hits.push({
      file: path.relative(root, file),
      line: baseLine + lineOf(text, issue.index) - 1,
      message: describe(issue),
      excerpt: text.slice(Math.max(0, issue.index - 30), issue.index + 30).replace(/\s+/g, ' '),
    });
  }
  void offsetText;
}

// 1. Seed JSON: every string value except ids, slugs, urls, paths, dates and enums.
const skipKeys = /^(id|slug|.*Id|.*Ids|.*Slug|.*Slugs|.*Url|.*Urls|.*Path|isbn13|status|model|pastel|currency|region|regions|billingPeriod|criterion|shape|color|scope|kind|coverSource|publishedAt|updatedAt|verifiedAt|factsVerifiedAt|audiobooksComCheckedAt|linkHref|deepLinkTemplate|sourceUrl|websiteUrl|destinationUrl|genres|bookSlug|startWith|role|audioReleaseDate|checkedAt|url|label|serviceA|serviceB)$/;
function walkJson(file: string, raw: string, value: unknown, key = '') {
  if (typeof value === 'string') {
    if (skipKeys.test(key)) return;
    const idx = raw.indexOf(JSON.stringify(value).slice(1, -1).slice(0, 40));
    check(file, value, idx >= 0 ? lineOf(raw, idx) : 1);
  } else if (Array.isArray(value)) {
    for (const v of value) walkJson(file, raw, v, key);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walkJson(file, raw, v, k);
  }
}
for (const file of walk(path.join(root, 'content', 'seed'), ['.json'])) {
  const raw = readFileSync(file, 'utf8');
  walkJson(file, raw, JSON.parse(raw));
}

// 2. Markdown bodies and trust pages
for (const file of [...walk(path.join(root, 'content', 'seed', 'bodies'), ['.md']), ...walk(path.join(root, 'content', 'pages'), ['.md'])]) {
  const text = readFileSync(file, 'utf8').split('\n').filter((l) => !/^\s*\|?\s*-{3,}/.test(l) && !/^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(l)).join('\n');
  check(file, text);
}

// 3. JSX text and visible props
const visibleProps = new Set(['alt', 'title', 'aria-label', 'placeholder', 'label', 'content', 'intro', 'eyebrow', 'description']);
for (const file of [...walk(path.join(root, 'app'), ['.tsx']), ...walk(path.join(root, 'components'), ['.tsx'])]) {
  if (file.includes(`${path.sep}admin${path.sep}`) || file.includes('styleguide')) continue;
  const src = readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) {
      const t = node.getText();
      if (t.trim()) check(file, t, sf.getLineAndCharacterOfPosition(node.getStart()).line + 1);
    } else if (ts.isJsxAttribute(node) && visibleProps.has(node.name.getText()) && node.initializer) {
      const init = node.initializer;
      const text = ts.isStringLiteral(init) ? init.text
        : ts.isJsxExpression(init) && init.expression && ts.isStringLiteralLike(init.expression) ? init.expression.text : null;
      if (text) check(file, text, sf.getLineAndCharacterOfPosition(node.getStart()).line + 1);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

if (hits.length) {
  for (const h of hits) console.log(`${h.file}:${h.line}  ${h.message}\n    ...${h.excerpt}...`);
  console.log(`\n${hits.length} copy issue${hits.length === 1 ? '' : 's'} found.`);
  process.exit(1);
}
console.log('Copy check passed: no dashes, banned phrases or emoji found.');
