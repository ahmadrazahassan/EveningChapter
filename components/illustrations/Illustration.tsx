import { existsSync } from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { Blob } from './Blob';

type Fallback = Parameters<typeof Blob>[0];

/**
 * Renders an owner generated illustration from public/images when the file exists.
 * Until then it draws a coded blob character in the same style, and in development
 * it notes the expected file name so nothing is forgotten.
 */
export function Illustration({
  src, width = 1024, height = 1024, className = '', sizes = '(min-width: 1024px) 320px, 70vw',
  fallback = {}, priority = false,
}: {
  src: string | null; width?: number; height?: number; className?: string; sizes?: string;
  fallback?: Fallback; priority?: boolean;
}) {
  const exists = src ? existsSync(path.join(process.cwd(), 'public', src)) : false;
  if (src && exists) {
    return <Image src={src} alt="" width={width} height={height} sizes={sizes} className={className} priority={priority} />;
  }
  return (
    <span className={`relative flex flex-col items-center justify-center ${className}`}>
      <Blob {...fallback} />
      {process.env.NODE_ENV === 'development' && src && (
        <span className="mt-1 font-mono text-[10px] text-ink/45">{src.replace('/images/', '')}</span>
      )}
    </span>
  );
}
