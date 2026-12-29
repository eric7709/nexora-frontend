'use client';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

export function useBatchFilters() {
  const [f, set] = useQueryStates({
    search: parseAsString.withDefault(''),
    status: parseAsString.withDefault(''),
    sort: parseAsStringLiteral(['id', 'productionEndDate'] as const).withDefault('id'),
    order: parseAsStringLiteral(['desc', 'asc'] as const).withDefault('desc'),
    page: parseAsInteger.withDefault(1),
    limit: parseAsInteger.withDefault(10),
  });
  return { f, set };
}

export type BatchFilters = ReturnType<typeof useBatchFilters>;
