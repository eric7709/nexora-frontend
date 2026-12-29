import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { workOrderApi } from "@/shared/api/productionApi";
import type {
  CreateWorkOrderRequest,
  WorkOrderSearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { WorkOrderResponse } from "../types";

export const useSearchWorkOrders = (criteria: WorkOrderSearchCriteria = {}) => useQuery<PageResponse<WorkOrderResponse>, ApiError>({
  queryKey: ["work-orders",
    criteria],
  queryFn: () => workOrderApi.search(criteria),
  placeholderData: keepPreviousData
});
