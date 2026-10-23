import type { GridItem, QueryState } from '../contracts.js';

export function filterItems<T extends GridItem>(items: readonly T[], q: QueryState, locale?: string): T[] {
  const term = q.text.normalize('NFKC').trim().toLocaleLowerCase(locale);
  const queryCats = new Set(q.categoryIds);
  const filtered = items.filter(item => {
    if (queryCats.size) {
      const member = new Set(item.categoryIds ?? []);
      if (q.categoryMatch === 'all'
        ? ![...queryCats].every(id => member.has(id))
        : ![...queryCats].some(id => member.has(id))) return false;
    }
    if (q.tagIds?.length && !q.tagIds.every(tag => (item.tags ?? []).includes(tag))) return false;
    if (!term) return true;
    return [item.label, item.symbol ?? '', item.description ?? '', ...(item.tags ?? [])]
      .some(s => s.normalize('NFKC').toLocaleLowerCase(locale).includes(term));
  });
  if (!q.orderBy) return filtered;
  const getValue = (item: T): string | number => {
    if (q.orderBy === 'label') return item.label;
    if (q.orderBy === 'symbol') return item.symbol ?? '';
    if (q.orderBy === 'number') return item.number ?? '';
    if (q.orderBy === 'category') return item.categoryIds?.[0] ?? '';
    // arbitrary metadata fields, while avoiding reflection on prototypes
    const m = item.metadata as Record<string, unknown> | undefined;
    const v = m && Object.hasOwn(m, q.orderBy!) ? m[q.orderBy!] : undefined;
    return typeof v === 'string' || typeof v === 'number' ? v : '';
  };
  const dir = q.direction === 'desc' ? -1 : 1;
  const compare = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  return filtered.map((item, index) => ({ item, index })).sort((a, b) => {
    const av = getValue(a.item), bv = getValue(b.item);
    const diff = typeof av === 'number' && typeof bv === 'number' ? av - bv : compare.compare(String(av), String(bv));
    return diff * dir || a.index - b.index;
  }).map(({ item }) => item);
}

export function countCategories<T extends GridItem>(items: readonly T[]): Readonly<Record<string, number>> {
  const counts: Record<string, number> = Object.create(null) as Record<string, number>;
  for (const item of items) {
    for (const id of new Set(item.categoryIds ?? [])) counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

/** Counts are computed over the current search results with tag/category facets omitted independently. */
export function countTags<T extends GridItem>(items: readonly T[]): Readonly<Record<string, number>> {
  const counts: Record<string, number> = Object.create(null) as Record<string, number>;
  for (const item of items) for (const tag of new Set(item.tags ?? [])) counts[tag] = (counts[tag] ?? 0) + 1;
  return counts;
}
