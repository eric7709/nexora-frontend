import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { deliveryApi } from "@/shared/api/productionApi";
import type {
  CreateDeliveryRequest,
  DeliverySearchCriteria,
  UpdateDeliveryStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { DeliveryResponse } from "../types";

export const useSearchDeliveries = (criteria: DeliverySearchCriteria = {}) => useQuery<PageResponse<DeliveryResponse>, ApiError>({
  queryKey: ["deliveries",
    criteria],
  queryFn: () => deliveryApi.search(criteria),
  placeholderData: keepPreviousData
});
