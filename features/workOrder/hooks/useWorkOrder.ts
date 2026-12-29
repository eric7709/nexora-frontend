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

export const useWorkOrder = (id?: number) => useQuery<WorkOrderResponse, ApiError>({
  queryKey: ["work-orders",
    id],
  queryFn: () => workOrderApi.get(id as number),
  enabled: Number.isFinite(id)
});
