import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { productionOrderApi } from "@/shared/api/productionApi";
import type {
  ProductionOrderSearchCriteria,
  UpdatePaymentStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { ProductionOrderResponseDTO } from "../types";

export const useProductionOrder = (id?: number) => useQuery<ProductionOrderResponseDTO, ApiError>({
  queryKey: ["production-orders",
    id],
  queryFn: () => productionOrderApi.get(id as number),
  enabled: Number.isFinite(id)
});
