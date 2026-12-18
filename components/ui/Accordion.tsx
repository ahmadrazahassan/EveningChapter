'use client';

import { useId, useState, type ReactNode } from 'react';
import { Plus } from '@phosphor-icons/react';

export type AccordionItem = { id: string; title: string; content: ReactNode };

/** Rows separated by hairlines; the plus turns into an X when open. */
export function Accordion({ items, defaultOpen }: { items: AccordionItem[]; defaultOpen?: string }) {
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const base = useId();
  return (
    <div className="border-t border-line">
      {items.map((item) => {
        const isOpen = open === item.id;
        const btnId = `${base}-${item.id}-btn`;
        const panelId = `${base}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-line">
            <h3 className="m-0">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left font-display text-[19px] font-medium text-ink md:text-[21px]"
              >
                <span>{item.title}</span>
                <span className="icon-btn" aria-hidden>
                  <Plus size={18} className={`transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="pb-7 pr-14 text-ink-2"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
