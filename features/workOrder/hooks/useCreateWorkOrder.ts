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

export const useCreateWorkOrder = () => {
  const qc = useQueryClient(); return useMutation<WorkOrderResponse, ApiError, CreateWorkOrderRequest>({
    mutationFn: (body: CreateWorkOrderRequest) => workOrderApi.create(body),
    onSuccess: () => Promise.all([
      qc.invalidateQueries({ queryKey: ["work-orders"] }),
      qc.invalidateQueries({ queryKey: ["production-orders"] }),
      qc.invalidateQueries({ queryKey: ["notifications"] })
    ])
  });
};
