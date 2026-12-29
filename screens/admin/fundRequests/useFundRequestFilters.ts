'use client';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';

const text = parseAsString.withDefault('');

export function useFundRequestFilters() {
  const [filters, set] = useQueryStates({
    search: text,
    type: text,
    status: text,
    fromDate: text,
    toDate: text,
    page: parseAsInteger.withDefault(1),
    limit: parseAsInteger.withDefault(10),
  });
  // Any change to a filter goes back to the first page.
  const update = (patch: Partial<typeof filters>) => set({ page: 1, ...patch });
  const clear = () => set(null);
  return { filters, update, clear };
}
