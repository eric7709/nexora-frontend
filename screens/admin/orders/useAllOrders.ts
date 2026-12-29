import { useQuery } from '@tanstack/react-query';
import { productionOrderApi } from '@/shared/api/productionApi';
import type { ProductionOrderResponseDTO, ProductionOrderSearchCriteria } from '@/features/productionOrder/types';
import type { ApiError } from '@/shared/utils/apiError';

/** Every matching order. Needed because the backend cannot filter by product, customer or quantity. */
export const useAllOrders = (criteria: ProductionOrderSearchCriteria) =>
  useQuery<ProductionOrderResponseDTO[], ApiError>({
    queryKey: ['production-orders', 'all', criteria],
    queryFn: async () => {
      const rows: ProductionOrderResponseDTO[] = [];
      for (let page = 1; ; page++) {
        const result = await productionOrderApi.search({ ...criteria, page, limit: 100 });
        rows.push(...result.content);
        if (result.last || !result.content.length) return rows;
      }
    },
  });
