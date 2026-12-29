import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { productionOrderApi } from "@/shared/api/productionApi";
import type {
  ProductionOrderSearchCriteria,
  UpdatePaymentStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { ProductionOrderResponseDTO } from "../types";

export const useSearchProductionOrders = (criteria: ProductionOrderSearchCriteria = {}) => useQuery<PageResponse<ProductionOrderResponseDTO>, ApiError>({
  queryKey: ["production-orders",
    criteria],
  queryFn: () => productionOrderApi.search(criteria),
  placeholderData: keepPreviousData
});
