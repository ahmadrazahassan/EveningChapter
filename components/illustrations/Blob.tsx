/**
 * Coded stand in for the ChatGPT illustrations, drawn in the same character style:
 * a solid blob with dot eyes and a small smile, plus thin black line props.
 * It shows only until the owner drops the real PNG into public/images.
 */
type Kind = 'round' | 'star' | 'flower' | 'cloud' | 'bean' | 'square';
const palette: Record<string, string> = {
  green: '#14E25B', orange: '#F28C4E', coral: '#EF8A8A', blue: '#6E9BF5', yellow: '#F5C842', lilac: '#D7A6F2', deep: '#2FBF71',
};

const bodies: Record<Kind, string> = {
  round: 'M60 22c22 0 38 16 38 40s-16 38-38 38-38-14-38-38 16-40 38-40z',
  star: 'M60 14c6 0 9 14 16 17s20-3 23 3-8 16-6 23 12 14 8 20-18 3-23 8-7 21-18 21-12-16-18-21-20-2-23-8 9-14 8-20-9-17-6-23 16 0 23-3 10-17 16-17z',
  flower: 'M60 24a17 17 0 0 1 17 17 17 17 0 1 1 0 34 17 17 0 0 1-34 0 17 17 0 1 1 0-34 17 17 0 0 1 17-17z',
  cloud: 'M36 96c-14 0-22-9-22-20 0-10 7-17 16-19 0-15 12-27 28-27 13 0 22 8 26 18 12 1 22 11 22 24 0 14-10 24-24 24z',
  bean: 'M40 30c14-12 40-8 50 10s6 42-12 52-40 6-48-12c-6-14 4-20 2-30-2-8 0-14 8-20z',
  square: 'M38 26h44c12 0 18 6 18 18v40c0 12-6 18-18 18H38c-12 0-18-6-18-18V44c0-12 6-18 18-18z',
};

export function Blob({
  kind = 'round', color = 'green', headphones = false, book = false, className = '', size = 180,
}: { kind?: Kind; color?: keyof typeof palette; headphones?: boolean; book?: boolean; className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden>
      <path d={bodies[kind]} fill={palette[color]} />
      {/* face */}
      <circle cx="50" cy="60" r="3" fill="#111" />
      <circle cx="70" cy="60" r="3" fill="#111" />
      <path d="M53 70q7 6 14 0" fill="none" stroke="#111" strokeWidth="2.2" strokeLinecap="round" />
      {headphones && (
        <g fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round">
          <path d="M30 58c0-20 13-32 30-32s30 12 30 32" />
          <rect x="24" y="54" width="9" height="16" rx="4" fill="#111" />
          <rect x="87" y="54" width="9" height="16" rx="4" fill="#111" />
        </g>
      )}
      {book && (
        <g fill="#fff" stroke="#111" strokeWidth="2" strokeLinejoin="round">
          <path d="M42 84l18 4 18-4v18l-18 4-18-4z" />
          <path d="M60 88v18" />
        </g>
      )}
      {/* thin line legs */}
      <g stroke="#111" strokeWidth="2" strokeLinecap="round">
        <path d="M50 101v9M70 101v9" />
      </g>
    </svg>
  );
}
