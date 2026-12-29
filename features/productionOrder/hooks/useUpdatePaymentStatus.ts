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

export const useUpdatePaymentStatus = () => {
  const qc = useQueryClient(); return useMutation<ProductionOrderResponseDTO, ApiError, { id: number; body: UpdatePaymentStatusRequest }>({
    mutationFn: ({ id,
      body }: { id: number; body: UpdatePaymentStatusRequest }) => productionOrderApi.updatePayment(id,
        body),
    onSuccess: () => Promise.all([
      qc.invalidateQueries({ queryKey: ["production-orders"] }),
      qc.invalidateQueries({ queryKey: ["payments"] }),
    ])
  });
};
