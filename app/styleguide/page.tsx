import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight, Plus } from '@phosphor-icons/react/dist/ssr';
import { Blob } from '@/components/illustrations/Blob';
import { GenreShape } from '@/components/illustrations/GenreShape';
import { Score } from '@/components/ui/Score';

export const metadata: Metadata = { title: 'Styleguide', robots: { index: false, follow: false } };

const surfaces = [
  ['White', 'bg-white'], ['Grey page', 'bg-bg'], ['Mint', 'bg-mint'], ['Butter', 'bg-butter'], ['Lavender', 'bg-lavender'],
  ['Peach', 'bg-peach'], ['Sky', 'bg-sky'], ['Pink', 'bg-pink'], ['Sand', 'bg-sand'],
] as const;
const swatches = ['#F1F1F1', '#FFFFFF', '#111111', '#3A3A3A', '#6B6B6B', '#BFBFBF', '#E3E3E3', '#14E25B', '#0B9E3E', '#06240F', '#D4F8E0', '#F3EC94', '#C9CDF6', '#FFD0BC', '#C6DAFF', '#F6C7EF', '#ECE7DF'];
const shapes = ['hexagon', 'roundsquare', 'flower', 'doublecircle', 'pill', 'starblob', 'circle', 'arch'] as const;

/** Hidden component gallery: buttons on every surface, colors, type, shapes and characters. */
export default function Styleguide() {
  // A design tool for local work only. Visitors to the live site get a normal 404.
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <div className="space-y-4 p-3 md:p-4">
      <section className="sheet p-8 md:p-12">
        <p className="t-micro text-muted">Styleguide (noindex)</p>
        <h1 className="t-display mt-4">Find your next great listen.</h1>
        <h2 className="t-h2 mt-8">Heading two</h2>
        <h3 className="t-h3 mt-4">Heading three</h3>
        <p className="mt-4 max-w-[62ch]">Body text in Inter. Credit plans give you one book to keep each month. <a href="#" className="link">A link looks like this</a>.</p>
        <p className="t-micro mt-4 text-muted">Micro label</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="chip">Chip</span><span className="chip chip-dot">Updated December 2026</span><span className="chip chip-filled">Filled</span>
          <button className="icon-btn" aria-label="Add"><Plus size={18} /></button>
          <Score value={4.5} /><Score value={3.5} size="sm" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {swatches.map((c) => <span key={c} className="flex h-16 w-24 items-end rounded-xl border border-line-soft p-2 text-[10px]" style={{ background: c, color: ['#111111', '#3A3A3A', '#0B9E3E', '#06240F', '#6B6B6B'].includes(c) ? '#fff' : '#111' }}>{c}</span>)}
        </div>
      </section>
      {surfaces.map(([label, cls]) => (
        <section key={label} className={`${cls} rounded-[32px] p-8`}>
          <p className="t-micro text-ink/60">{label}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn btn-primary">Start free trial <ArrowRight size={18} weight="bold" /></button>
            <button className="btn btn-dark">Subscribe</button>
            <button className="btn btn-light">Read the full review</button>
            <button className="btn btn-primary btn-sm">Small</button>
            <button className="btn btn-light btn-lg">Large</button>
          </div>
        </section>
      ))}
      <section className="sheet p-8">
        <div className="flex flex-wrap items-end gap-6">{shapes.map((s, i) => <GenreShape key={s} shape={s} color={(['primary', 'butter', 'lavender', 'sky', 'peach', 'pink', 'mint', 'sand'] as const)[i]} size={90} />)}</div>
        <div className="hairline bg-ink" />
        <div className="mt-8 flex flex-wrap items-end gap-4">
          <Blob kind="round" color="green" headphones size={120} /><Blob kind="star" color="orange" book size={120} />
          <Blob kind="flower" color="coral" size={120} /><Blob kind="cloud" color="lilac" headphones size={120} />
          <Blob kind="bean" color="deep" book size={120} /><Blob kind="square" color="yellow" size={120} />
        </div>
      </section>
    </div>
  );
}
