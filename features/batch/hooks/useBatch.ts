import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { batchApi } from "@/shared/api/productionApi";
import type {
  BatchSearchCriteria,
  UpdateBatchProductionRequest,
  UpdateBatchStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { BatchResponse } from "../types";

export const useBatch = (id?: number) => useQuery<BatchResponse, ApiError>({
  queryKey: ["batches",
    id],
  queryFn: () => batchApi.get(id as number),
  enabled: Number.isFinite(id)
});
