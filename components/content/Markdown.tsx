import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';

/**
 * Renders editorial Markdown (from content/seed), sanitized.
 * Internal links use next/link; external links open in a new tab.
 * Tokens like {{siteName}} are replaced from the `vars` map.
 */
export function Markdown({ children, vars = {}, className = 'prose-site' }: { children: string | null; vars?: Record<string, string>; className?: string }) {
  if (!children) return null;
  const text = children.replace(/\{\{(\w+)\}\}/g, (m, key: string) => vars[key] ?? m);
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          a: ({ href = '', children: c }) =>
            href.startsWith('/') ? (
              <Link href={href} prefetch={href.startsWith('/go/') ? false : undefined} rel={href.startsWith('/go/') ? 'sponsored nofollow noopener' : undefined}>
                {c}
              </Link>
            ) : (
              <a href={href} target="_blank" rel="noopener">{c}</a>
            ),
          h2: ({ children: c }) => <h2 id={slugify(String(c))}>{c}</h2>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Table of contents from the H2s in a Markdown body. */
export function tocFromMarkdown(md: string | null): { id: string; label: string }[] {
  if (!md) return [];
  return [...md.matchAll(/^## (.+)$/gm)].map((m) => ({ id: slugify(m[1]), label: m[1] }));
}
