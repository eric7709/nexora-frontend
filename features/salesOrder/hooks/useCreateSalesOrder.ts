import {
useMutation,
useQueryClient
} from "@tanstack/react-query";
import { salesOrderApi } from "@/shared/api/productionApi";
import type { SalesOrderRequest } from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { ProductionOrderResponseDTO } from "@/features/productionOrder/types";

export const useCreateSalesOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<ProductionOrderResponseDTO, ApiError, SalesOrderRequest>({
    mutationFn: (payload: SalesOrderRequest) => salesOrderApi.create(payload),
    onSuccess: () => {
      ["production-orders", "customers", "companies", "products"].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
    },
  });
};
