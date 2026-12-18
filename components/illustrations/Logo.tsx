/** The site mark: a rounded square with a soft circular notch, like a bookmark or a speaker. */
export function LogoMark({ size = 28, color = '#111111' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path
        fill={color}
        d="M9 3h14a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9a6 6 0 0 1 6-6zm7 7.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z"
        fillRule="evenodd"
      />
      <circle cx="16" cy="16" r="2.2" fill="#14E25B" />
    </svg>
  );
}
