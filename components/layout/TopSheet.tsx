import type { ReactNode } from 'react';

/** The opening block of every page, straight on the page background: no box, no rounded corners. The header sits over its top, so content starts below it. */
export function TopSheet({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="container-site pb-8 pt-[110px] md:pb-10 md:pt-[136px]">{children}</div>
    </div>
  );
}
