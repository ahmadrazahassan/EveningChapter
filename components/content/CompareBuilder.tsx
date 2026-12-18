'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Pick two services; goes to the matching comparison page if we have written one. */
export function CompareBuilder({ services, pairs }: { services: { slug: string; name: string }[]; pairs: string[] }) {
  const router = useRouter();
  const [a, setA] = useState(services[0]?.slug ?? '');
  const [b, setB] = useState(services[1]?.slug ?? '');
  const match = pairs.find((p) => p === `${a}-vs-${b}`) ?? pairs.find((p) => p === `${b}-vs-${a}`);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (match) router.push(`/compare/${match}`);
      }}
      className="mx-auto flex max-w-[760px] flex-col items-stretch gap-6 rounded-[24px] bg-white p-6 md:flex-row md:items-end md:p-8"
    >
      {[['First app', a, setA], ['Second app', b, setB]].map(([label, value, set], i) => (
        <div key={i} className="field flex-1">
          <label htmlFor={`cmp-${i}`} className="field-label">{label as string}</label>
          <select id={`cmp-${i}`} className="field-input" value={value as string} onChange={(e) => (set as (v: string) => void)(e.target.value)}>
            {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </div>
      ))}
      <div className="flex flex-col items-center gap-2">
        <button type="submit" className="btn btn-primary" disabled={!match || a === b}>Compare</button>
      </div>
      {!match && a !== b && <p className="t-small text-muted md:hidden">We have not written that comparison yet.</p>}
    </form>
  );
}
