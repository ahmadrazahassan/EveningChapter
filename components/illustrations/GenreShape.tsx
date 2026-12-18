import type { Genre } from '@/lib/schemas';

export const colorHex: Record<Genre['color'], string> = {
  primary: '#14E25B', mint: '#9FEDBC', butter: '#F3EC94', lavender: '#C9CDF6', peach: '#FFD0BC',
  sky: '#C6DAFF', pink: '#F6C7EF', sand: '#E2DACD',
};

/** Flat geometric shapes in one solid color (ref 2). Hard edged SVG, never gradients. */
export function GenreShape({
  shape, color, size = 120, className = '', title,
}: { shape: Genre['shape']; color: Genre['color']; size?: number; className?: string; title?: string }) {
  const fill = colorHex[color];
  const common = { width: size, height: size, viewBox: '0 0 100 100', className, role: title ? 'img' : undefined, 'aria-hidden': title ? undefined : true } as const;
  const t = title ? <title>{title}</title> : null;
  switch (shape) {
    case 'hexagon':
      return <svg {...common}>{t}<path d="M50 4 89.8 27v46L50 96 10.2 73V27z" fill={fill} strokeLinejoin="round" /></svg>;
    case 'roundsquare':
      return <svg {...common}>{t}<rect x="8" y="8" width="84" height="84" rx="26" fill={fill} /></svg>;
    case 'flower':
      return (
        <svg {...common}>{t}
          <g fill={fill}>
            <circle cx="50" cy="28" r="23" /><circle cx="50" cy="72" r="23" />
            <circle cx="28" cy="50" r="23" /><circle cx="72" cy="50" r="23" />
            <circle cx="50" cy="50" r="22" />
          </g>
        </svg>
      );
    case 'doublecircle':
      return <svg {...common}>{t}<g fill={fill}><circle cx="34" cy="50" r="30" /><circle cx="66" cy="50" r="30" /></g></svg>;
    case 'pill':
      return <svg {...common}>{t}<rect x="22" y="4" width="56" height="92" rx="28" fill={fill} /></svg>;
    case 'starblob':
      return (
        <svg {...common}>{t}
          <path fill={fill} d="M50 6c6 0 9 13 15 15s18-4 21 1-6 15-4 21 12 13 9 18-16 3-21 7-5 18-11 18-9-14-15-15-18 6-21 1 5-15 3-21-13-12-10-18 16-4 21-8S44 6 50 6z" />
        </svg>
      );
    case 'arch':
      return <svg {...common}>{t}<path d="M12 96V50a38 38 0 0 1 76 0v46z" fill={fill} /></svg>;
    case 'circle':
    default:
      return <svg {...common}>{t}<circle cx="50" cy="50" r="44" fill={fill} /></svg>;
  }
}
