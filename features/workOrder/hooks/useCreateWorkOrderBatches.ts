import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { workOrderApi } from "@/shared/api/productionApi";
import type {
  CreateWorkOrderRequest,
  WorkOrderSearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { WorkOrderResponse } from "../types";

export const useCreateWorkOrderBatches = () => {
  const qc = useQueryClient(); return useMutation<WorkOrderResponse, ApiError, number>({
    mutationFn: (id: number) => workOrderApi.createBatches(id),
    onSettled: () => qc.invalidateQueries({ queryKey: ["production-orders"] }),
    onSuccess: () => Promise.all([
      qc.invalidateQueries({ queryKey: ["work-orders"] }),
      qc.invalidateQueries({ queryKey: ["batches"] })
    ])
  });
};
