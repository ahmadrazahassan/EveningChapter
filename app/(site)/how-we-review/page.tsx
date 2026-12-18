import { TrustPage } from '@/components/content/TrustPage';
import { criterionWeights } from '@/lib/score';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'How we review',
  description: 'Our scoring method, the exact weights behind every score, how we check prices and how we fix mistakes.',
  path: '/how-we-review',
});

/** The table is built from lib/score.ts, so the page and the code can never disagree. */
const criteriaTable = [
  '| Criterion | Weight | What we ask |',
  '|---|---|---|',
  ...Object.values(criterionWeights).map((c) => `| ${c.label} | ${Math.round(c.weight * 100)}% | ${c.question} |`),
].join('\n');

export default function HowWeReviewPage() {
  return (
    <TrustPage
      slug="how-we-review"
      title="How we review"
      intro="The method behind every score on this site, with the exact weights we use."
      extraVars={{ criteriaTable }}
    />
  );
}
