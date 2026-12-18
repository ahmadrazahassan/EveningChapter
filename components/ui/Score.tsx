/** A big numeral plus five small dots. Never stars. */
export function Score({
  value, size = 'md', onDark = false, label,
}: { value: number | null; size?: 'sm' | 'md' | 'lg'; onDark?: boolean; label?: string }) {
  if (value == null) {
    return (
      <span className={`t-small ${onDark ? 'text-white/70' : 'text-muted'}`}>
        {label ?? 'Not scored yet'}
      </span>
    );
  }
  const numeral = size === 'lg' ? 't-numeral' : size === 'md' ? 'text-[34px]' : 'text-[22px]';
  return (
    <span className="inline-flex items-end gap-3" aria-label={`${value} out of 5`} role="img">
      <span
        className={`font-display font-semibold leading-none tracking-[-0.03em] tabular-nums ${numeral} ${onDark ? 'text-white' : 'text-ink'}`}
        aria-hidden
      >
        {value.toFixed(1)}
      </span>
      <Dots value={value} onDark={onDark} />
    </span>
  );
}

export function Dots({ value, onDark = false }: { value: number; onDark?: boolean }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="mb-[6px] inline-flex gap-[5px]" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = rounded >= i ? 'full' : rounded >= i - 0.5 ? 'half' : 'empty';
        return (
          <svg key={i} width="9" height="9" viewBox="0 0 10 10">
            <circle cx="5" cy="5" r="4.25" fill={fill === 'full' ? '#14E25B' : 'none'} stroke={fill === 'empty' ? (onDark ? 'rgba(255,255,255,.4)' : '#BFBFBF') : '#0B9E3E'} strokeWidth="1.2" />
            {fill === 'half' && <path d="M5 .75a4.25 4.25 0 0 0 0 8.5z" fill="#14E25B" />}
          </svg>
        );
      })}
    </span>
  );
}

/** Horizontal score bar for score breakdowns. Solid fills only. */
export function ScoreBar({ label, score, weight, note }: { label: string; score: number; weight: number; note?: string }) {
  return (
    <div className="py-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-medium text-ink">
          {label} <span className="t-micro ml-2 text-muted">{Math.round(weight * 100)}%</span>
        </span>
        <span className="font-display text-lg font-semibold tabular-nums text-ink">{score.toFixed(1)}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-line-soft" aria-hidden>
        <div className="h-2 rounded-full bg-primary" style={{ width: `${(score / 5) * 100}%` }} />
      </div>
      {note && <p className="t-small mt-2 text-muted">{note}</p>}
    </div>
  );
}
