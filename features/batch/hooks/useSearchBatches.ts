import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { batchApi } from "@/shared/api/productionApi";
import type {
  BatchSearchCriteria,
  UpdateBatchProductionRequest,
  UpdateBatchStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { BatchResponse } from "../types";

export const useSearchBatches = (criteria: BatchSearchCriteria = {}) => useQuery<PageResponse<BatchResponse>, ApiError>({
  queryKey: ["batches",
    criteria],
  queryFn: () => batchApi.search(criteria),
  placeholderData: keepPreviousData
});
