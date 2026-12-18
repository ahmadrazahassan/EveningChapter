'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { X } from '@phosphor-icons/react';

/** Mobile only CTA bar. Dismissible, appears after some scrolling, and steps aside at the end of the page so the footer and its disclosure stay readable. */
export function StickyCta({ children, label, note }: { children: ReactNode; label: string; note?: string }) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setVisible(window.scrollY > 700 && left > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (dismissed) return null;
  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-[24px] border border-line-soft bg-white p-3 pl-5 shadow-[0_10px_30px_rgba(17,17,17,0.12)] transition-transform duration-300 motion-reduce:transition-none md:hidden ${visible ? 'translate-y-0' : 'translate-y-[140%]'}`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <span className="text-sm font-semibold leading-tight text-ink">
        {label}
        {note && <span className="block whitespace-nowrap text-[12px] font-normal text-muted">{note}</span>}
      </span>
      <div className="flex items-center gap-2">
        {children}
        <button type="button" className="icon-btn !h-10 !w-10" aria-label="Dismiss" onClick={() => setDismissed(true)}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
