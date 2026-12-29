'use client';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

const parsers = {
  search: parseAsString.withDefault(''),
  productName: parseAsString.withDefault(''),
  companyId: parseAsInteger,
  categoryId: parseAsInteger,
  sortBy: parseAsStringLiteral(['id', 'productName'] as const).withDefault('id'),
  sortDirection: parseAsStringLiteral(['asc', 'desc'] as const).withDefault('desc'),
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
};

export function useProductFilters() {
  const [filters, setFilters] = useQueryStates(parsers);
  /** Changing a filter returns to page 1. */
  const update = (patch: Parameters<typeof setFilters>[0]) => setFilters({ page: 1, ...(patch as object) });
  const clear = () => setFilters(null);
  return { filters, update, clear, setPage: (page: number) => setFilters({ page }) };
}

export type ProductFilters = ReturnType<typeof useProductFilters>;
