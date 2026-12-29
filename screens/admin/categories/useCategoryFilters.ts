'use client';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

const parsers = {
  search: parseAsString.withDefault(''),
  description: parseAsString.withDefault(''),
  sortBy: parseAsStringLiteral(['id', 'name'] as const).withDefault('id'),
  sortDirection: parseAsStringLiteral(['asc', 'desc'] as const).withDefault('desc'),
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
};

export function useCategoryFilters() {
  const [filters, setFilters] = useQueryStates(parsers);
  /** Changing a filter returns to page 1. */
  const update = (patch: Parameters<typeof setFilters>[0]) => setFilters({ page: 1, ...(patch as object) });
  const clear = () => setFilters(null);
  return { filters, update, clear, setPage: (page: number) => setFilters({ page }) };
}

export type CategoryFilters = ReturnType<typeof useCategoryFilters>;
