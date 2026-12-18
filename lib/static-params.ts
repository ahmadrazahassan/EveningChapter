/** Cache Components needs at least one param; a placeholder renders notFound() when nothing is published. */
export function withPlaceholder<T extends Record<string, string>>(items: T[], key: keyof T): T[] {
  return items.length ? items : [{ [key]: '__none__' } as T];
}
