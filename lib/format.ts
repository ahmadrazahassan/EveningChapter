const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "7 December 2026" style, parsed without time zone surprises. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${months[m - 1]} ${d}, ${y}`;
}

export function formatMonthYear(iso: string | null | undefined): string {
  if (!iso) return '';
  const [y, m] = iso.slice(0, 10).split('-').map(Number);
  return `${months[m - 1]} ${y}`;
}

export function formatMoney(cents: number | null | undefined, currency = 'USD'): string {
  if (cents == null) return '';
  if (cents === 0) return 'Free';
  const value = cents / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/** 692 becomes "11 hr 32 min". */
export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export function periodLabel(period: 'month' | 'year' | 'one_time'): string {
  return period === 'month' ? 'a month' : period === 'year' ? 'a year' : 'once';
}

export function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.floor((Date.parse(toIso.slice(0, 10)) - Date.parse(fromIso.slice(0, 10))) / 86_400_000);
}

/** "Julia Whelan and a full cast". With short, more than two names become "Judy Greer and others". */
export function narratorLine(narrators: string[], { short = true }: { short?: boolean } = {}) {
  const named = narrators.filter((n) => n !== 'Full cast');
  if (narrators.includes('Full cast')) {
    return named.length ? `${(short ? named.slice(0, 2) : named).join(', ')} and a full cast` : 'a full cast';
  }
  return short && named.length > 2 ? `${named[0]} and others` : listJoin(named);
}
