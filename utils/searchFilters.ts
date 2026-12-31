import type { Filters } from '@/components/FiltersBar';

const text = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');

/** Accepts URL parameters or a saved row, so missing or odd values become blanks. */
export function toFilters(raw: Record<string, unknown> | null | undefined): Filters {
  const categoryId = Number(text(raw?.categoryId));
  return {
    q: text(raw?.q),
    categoryId: Number.isInteger(categoryId) && categoryId > 0 ? categoryId : '',
    minPrice: text(raw?.minPrice),
    maxPrice: text(raw?.maxPrice),
    city: text(raw?.city),
  };
}

export function searchHref(filters: Filters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '') params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/search?${query}` : '/search';
}

export function describeFilters(f: Filters): string {
  const parts = [
    f.q && `“${f.q}”`,
    f.categoryId !== '' && 'one category',
    f.city && `in ${f.city}`,
    f.minPrice && `from $${f.minPrice}`,
    f.maxPrice && `up to $${f.maxPrice}`,
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : 'All listings';
}
