import type { Criterion } from './schemas';

/**
 * Weights published on /how-we-review. Change them here and the page updates too.
 */
export const criterionWeights: Record<Criterion, { weight: number; label: string; question: string }> = {
  value: { weight: 0.25, label: 'Value', question: 'What does a book or an hour of listening really cost?' },
  catalog: { weight: 0.2, label: 'Catalog', question: 'Can you find the books people actually ask for?' },
  app: { weight: 0.2, label: 'App', question: 'Is the player calm, fast and reliable on phones and in the car?' },
  flexibility: { weight: 0.15, label: 'Flexibility', question: 'Can you pause, roll over credits, share or switch plans?' },
  trial: { weight: 0.1, label: 'Trial and cancellation', question: 'Is the trial clear and is leaving easy?' },
  extras: { weight: 0.1, label: 'Extras', question: 'What else comes with it: originals, ebooks, music, podcasts?' },
};

const round1 = (n: number) => Math.round((n + 1e-9) * 10) / 10;

export function overallServiceScore(scores: { criterion: Criterion; score: number }[]): number | null {
  if (scores.length !== Object.keys(criterionWeights).length) return null;
  const total = scores.reduce((sum, s) => sum + s.score * criterionWeights[s.criterion].weight, 0);
  return round1(total);
}

/** Book reviews: Story 40%, Narration 40%, Production 20%. Missing parts are left out and the rest reweighted. */
export const bookWeights = { story: 0.4, narration: 0.4, production: 0.2 } as const;

export function overallBookScore(story: number | null, narration: number | null, production: number | null) {
  const parts = [
    [story, bookWeights.story],
    [narration, bookWeights.narration],
    [production, bookWeights.production],
  ].filter((p): p is [number, number] => p[0] != null);
  if (!parts.length) return null;
  const weight = parts.reduce((s, [, w]) => s + w, 0);
  return round1(parts.reduce((s, [v, w]) => s + v * w, 0) / weight);
}
