'use client';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

export function useBomFilters() {
  const [f, set] = useQueryStates({
    search: parseAsString.withDefault(''),
    status: parseAsString.withDefault(''),
    min: parseAsString.withDefault(''),
    sort: parseAsStringLiteral(['id', 'customer', 'product', 'quantity'] as const).withDefault('id'),
    direction: parseAsStringLiteral(['desc', 'asc'] as const).withDefault('desc'),
  });
  return { f, set };
}
