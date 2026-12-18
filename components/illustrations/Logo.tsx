/**
 * The Evening Chapter mark. A crescent moon (evening, and a C) holds a bookmark (chapter),
 * and together they read as a lowercase e. No background, so it sits on any color.
 *
 * app/icon.svg and app/favicon.ico use a slightly heavier drawing made for 16 pixels.
 * Ready to use files for other places are in public/brand.
 */
export const markPaths = {
  moon: 'M59.45 26.5A28 28 0 1 0 53.56 49.87A21.84 21.84 0 0 1 19.86 37.5V26.5A17 17 0 0 1 53.14 26.5z',
  bookmark: 'M19.86 26.5H63L57.5 32L63 37.5H19.86z',
};

export function LogoMark({ size = 32, color = '#111111' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <path fill={color} d={markPaths.moon} />
      <path fill="#14E25B" d={markPaths.bookmark} />
    </svg>
  );
}
