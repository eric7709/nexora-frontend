'use client';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

export function useOrderFilters() {
  const [f, set] = useQueryStates({
    search: parseAsString.withDefault(''),
    minRequired: parseAsString.withDefault(''),
    maxRequired: parseAsString.withDefault(''),
    minQuantity: parseAsString.withDefault(''),
    maxQuantity: parseAsString.withDefault(''),
    minTotal: parseAsString.withDefault(''),
    maxTotal: parseAsString.withDefault(''),
    fromDate: parseAsString.withDefault(''),
    toDate: parseAsString.withDefault(''),
    payment: parseAsString.withDefault(''),
    delivery: parseAsString.withDefault(''),
    md: parseAsStringLiteral(['', 'yes', 'no'] as const).withDefault(''),
    sort: parseAsStringLiteral(['id', 'total', 'amountPaid'] as const).withDefault('id'),
    order: parseAsStringLiteral(['desc', 'asc'] as const).withDefault('desc'),
    page: parseAsInteger.withDefault(1),
    limit: parseAsInteger.withDefault(10),
  });
  return { f, set };
}

export type OrderFilters = ReturnType<typeof useOrderFilters>;
