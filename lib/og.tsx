import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { siteName } from '@/site.config';

export const ogSize = { width: 1200, height: 630 };

/** A cover file as a data address, with its own proportions. The picture itself is never changed. */
function coverData(coverPath: string | null) {
  if (!coverPath) return null;
  const file = path.join(process.cwd(), 'public', coverPath);
  if (!existsSync(file)) return null;
  return `data:image/${coverPath.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(file).toString('base64')}`;
}

/** Share card: one flat background, a big title and, when there is one, the real cover. */
export function ogCard({ eyebrow, title, note, coverPath }: { eyebrow: string; title: string; note?: string; coverPath: string | null }) {
  const cover = coverData(coverPath);
  const fontSize = title.length > 70 ? 50 : title.length > 42 ? 60 : 74;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#F1F1F1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 72 }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', width: cover ? 620 : 1000 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600, color: '#111' }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 12, height: 12, borderRadius: 99, background: '#14E25B' }} />
            </div>
            {siteName}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 26, color: '#4a4a4a' }}>{eyebrow}</div>
            <div style={{ marginTop: 16, fontSize, fontWeight: 700, color: '#111', letterSpacing: -2, lineHeight: 1.06 }}>{title}</div>
            {note ? <div style={{ marginTop: 22, fontSize: 28, color: '#3a3a3a', lineHeight: 1.3 }}>{note}</div> : null}
          </div>
          <div style={{ width: 120, height: 14, background: '#14E25B' }} />
        </div>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" width={380} height={440} style={{ objectFit: 'contain' }} />
        ) : null}
      </div>
    ),
    ogSize,
  );
}
