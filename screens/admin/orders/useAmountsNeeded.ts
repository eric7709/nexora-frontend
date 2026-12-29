import { useQueries } from '@tanstack/react-query';
import { bomApi } from '@/shared/api/productionApi';

/** Cost of each order's materials. An order without a bill of materials has no entry. */
export function useAmountsNeeded(orderIds: number[], enabled = true) {
  return useQueries({
    queries: orderIds.map((id) => ({
      queryKey: ['billOfMaterials', 'getByOrder', id],
      queryFn: () => bomApi.getByOrder(id),
      retry: false,
      enabled,
    })),
    combine: (results) => {
      const needed = new Map<number, number>();
      results.forEach((r, i) => {
        if (r.data) needed.set(orderIds[i], r.data.items.reduce((sum, x) => sum + x.quantity * (x.estimatedUnitCost ?? 0), 0));
      });
      return { needed, loading: enabled && results.some((r) => r.isLoading) };
    },
  });
}
