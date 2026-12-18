'use client';

import { useEffect, useState, type ReactNode } from 'react';

/** A slim header that slides in after the hero has scrolled away. */
export function StickyHeader({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div
      aria-hidden={!shown}
      inert={!shown}
      className={`fixed inset-x-0 top-0 z-40 border-b border-line-soft bg-white/95 backdrop-blur transition-transform duration-300 motion-reduce:transition-none ${shown ? 'translate-y-0' : '-translate-y-full'}`}
    >
      {children}
    </div>
  );
}
