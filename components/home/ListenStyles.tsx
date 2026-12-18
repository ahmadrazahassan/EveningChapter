'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowUpRight, Plus, X } from '@phosphor-icons/react';

export type ListenCard = {
  planName: string;
  serviceName: string;
  serviceSlug: string;
  price: string | null; // formatted, null when stale or unknown
  period: string;
  blurb: string;
  checked: string | null;
  includes: string[];
};

export type ListenStyleData = {
  id: string;
  label: string;
  name: string;
  explainer: string;
  art: ReactNode;
  cards: ListenCard[];
};

/** Ref 4 layout: a segmented pill toggle and three cards (sand, butter, night). */
export function ListenStyles({ styles }: { styles: ListenStyleData[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const style = styles[active];

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + styles.length) % styles.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="How you listen" onKeyDown={onKey} className="inline-flex rounded-full border border-line bg-white p-1">
          {styles.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => { refs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={i === active}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`relative min-h-10 cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-semibold leading-tight transition-colors sm:px-5 sm:text-sm ${i === active ? 'text-on-primary' : 'text-ink-2 hover:text-ink'}`}
            >
              {i === active && (
                <motion.span
                  layoutId="seg-pill"
                  transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.22, bounce: 0.15 }}
                  className="btn btn-primary absolute inset-0 !h-full !p-0"
                  aria-hidden
                />
              )}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 min-h-[460px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={style.id}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="grid gap-5 md:grid-cols-3"
          >
            <article className="relative flex min-h-[420px] flex-col overflow-hidden rounded-[24px] bg-sand p-7">
              <span className="chip w-fit border-ink/30">{style.name}</span>
              <p className="mt-6 max-w-[30ch] text-[17px] leading-relaxed text-ink">{style.explainer}</p>
              <div className="mt-auto -mb-7 -ml-2 h-[170px]">{style.art}</div>
            </article>
            {style.cards.map((card, i) => (
              <PlanCard key={card.planName + card.serviceName} card={card} dark={i === 1} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function PlanCard({ card, dark }: { card: ListenCard; dark: boolean }) {
  const [open, setOpen] = useState(false);
  const base = dark ? 'bg-night text-white' : 'bg-butter text-ink';
  return (
    <article className={`relative flex min-h-[420px] flex-col rounded-[24px] p-7 ${base}`} style={{ ['--notch-surface' as string]: '#fff' }}>
      <div className="flex items-start justify-between gap-3">
        <span className={`chip ${dark ? 'chip-on-dark' : 'border-ink/30'}`}>{card.serviceName}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Hide what is included' : 'Show what is included'}
          onClick={() => setOpen(!open)}
          className={`icon-btn ${dark ? 'icon-btn-on-dark' : 'border-ink/30'}`}
        >
          {open ? <X size={18} /> : <Plus size={18} />}
        </button>
      </div>
      {open && (
        <ul className={`absolute right-7 top-[76px] z-10 w-[min(260px,80%)] space-y-2 rounded-2xl border p-4 text-sm ${dark ? 'border-white/20 bg-[#1d1d1d]' : 'border-ink/15 bg-white'}`}>
          {card.includes.map((x) => <li key={x}>{x}</li>)}
        </ul>
      )}
      <p className={`mt-6 text-sm font-medium ${dark ? 'text-white/75' : 'text-ink-2'}`}>{card.planName}</p>
      <p className="mt-2 flex items-end gap-1.5">
        <span className="t-numeral">{card.price ?? 'See price'}</span>
        {card.price && card.price !== 'Free' && <span className={`mb-2 text-sm ${dark ? 'text-white/70' : 'text-ink-2'}`}>/{card.period}</span>}
      </p>
      <p className={`mt-5 max-w-[26ch] ${dark ? 'text-white/85' : 'text-ink-2'}`}>{card.blurb}</p>
      <p className={`t-micro mt-auto pr-20 pt-6 ${dark ? 'text-white/55' : 'text-ink/55'}`}>
        {card.checked ? `Checked ${card.checked}` : 'We could not confirm today’s price'}
      </p>
      <div className="notch">
        <Link href={`/reviews/${card.serviceSlug}`} className="icon-btn text-ink" aria-label={`Read our ${card.serviceName} review`}>
          <ArrowUpRight size={20} />
        </Link>
      </div>
    </article>
  );
}
