import type { Guide, Person } from './schemas';

const folder = { guide: 'guides', list: 'lists', post: 'blog' } as const;

/** Where a guide, list or blog post lives. */
export const articleHref = (a: Pick<Guide, 'kind' | 'slug'>) => `/${folder[a.kind]}/${a.slug}`;

/** Where a narrator or author page lives. */
export const personHref = (p: Pick<Person, 'role' | 'slug'>) => `/${p.role === 'narrator' ? 'narrators' : 'authors'}/${p.slug}`;
