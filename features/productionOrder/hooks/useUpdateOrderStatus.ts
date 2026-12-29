import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { productionOrderApi } from "@/shared/api/productionApi";
import type {
  ProductionOrderSearchCriteria,
  UpdatePaymentStatusRequest,
  UpdateOrderStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { ProductionOrderResponseDTO } from "../types";

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient(); return useMutation<ProductionOrderResponseDTO, ApiError, { id: number; body: UpdateOrderStatusRequest }>({
    mutationFn: ({ id,
      body }: { id: number; body: UpdateOrderStatusRequest }) => productionOrderApi.updateOrderStatus(id,
        body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["production-orders"] })
  });
};
