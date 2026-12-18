'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';

export type SearchItem = { type: 'App review' | 'Book' | 'Guide' | 'Comparison' | 'Blog' | 'Narrator' | 'Author'; title: string; text: string; href: string };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Client side search over a small prebuilt index of published pages. */
export function SearchBox({ items, empty }: { items: SearchItem[]; empty: ReactNode }) {
  const params = useSearchParams();
  const [q, setQ] = useState(() => params.get('q') ?? '');
  useEffect(() => {
    const url = new URL(window.location.href);
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  }, [q]);

  const results = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return items
      .map((it) => {
        const title = norm(it.title);
        const body = norm(it.text);
        let score = 0;
        for (const t of terms) {
          if (title.includes(t)) score += 3;
          else if (body.includes(t)) score += 1;
          else return null;
        }
        return { it, score };
      })
      .filter((r): r is { it: SearchItem; score: number } => r !== null)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.it);
  }, [q, items]);

  return (
    <div className="mx-auto max-w-[760px]">
      <label htmlFor="site-search" className="sr-only">Search the site</label>
      <div className="flex items-center gap-3 rounded-full border border-line bg-white px-5 focus-within:border-ink">
        <MagnifyingGlass size={20} className="text-muted" aria-hidden />
        <input
          id="site-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try Audible, Libby, narrators or a book title"
          className="h-14 w-full bg-transparent text-[17px] text-ink outline-none placeholder:text-[#9a9a9a]"
          autoFocus
        />
      </div>
      <p className="sr-only" aria-live="polite">{q ? `${results.length} results` : ''}</p>
      {q && results.length === 0 && <div className="mt-12 text-center">{empty}</div>}
      {results.length > 0 && (
        <ul className="mt-8 divide-y divide-line-soft rounded-[24px] bg-white px-6">
          {results.map((r) => (
            <li key={r.href} className="py-5">
              <Link href={r.href} className="group block">
                <span className="t-micro text-muted">{r.type}</span>
                <span className="mt-1 block font-display text-xl font-semibold text-ink group-hover:underline group-hover:decoration-primary group-hover:decoration-2 group-hover:underline-offset-4">{r.title}</span>
                <span className="t-small mt-1 line-clamp-2 block text-ink-2">{r.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
