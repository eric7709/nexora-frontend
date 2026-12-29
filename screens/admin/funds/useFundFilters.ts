'use client';
import { parseAsString, useQueryStates } from 'nuqs';

const text = parseAsString.withDefault('');

export function useFundFilters() {
  const [f, set] = useQueryStates({
    search: text,
    minAmount: text,
    maxAmount: text,
    minQty: text,
    maxQty: text,
    minTotal: text,
    maxTotal: text,
    fromDate: text,
    toDate: text,
  });
  return { f, set };
}

export type FundFilters = ReturnType<typeof useFundFilters>;
