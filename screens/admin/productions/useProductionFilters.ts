'use client';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

export function useProductionFilters() {
  const [f, set] = useQueryStates({
    search: parseAsString.withDefault(''),
    status: parseAsString.withDefault(''),
    order: parseAsStringLiteral(['desc', 'asc'] as const).withDefault('desc'),
    page: parseAsInteger.withDefault(1),
    limit: parseAsInteger.withDefault(10),
  });
  return { f, set };
}

export type ProductionFilters = ReturnType<typeof useProductionFilters>;
