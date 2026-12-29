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

export const useUpdateBatchStatus = () => {
  const qc = useQueryClient(); return useMutation<BatchResponse, ApiError, { id: number; body: UpdateBatchStatusRequest }>({
    mutationFn: ({ id,
      body }: { id: number; body: UpdateBatchStatusRequest }) => batchApi.updateStatus(id,
        body),
    onSuccess: () => Promise.all([
      qc.invalidateQueries({ queryKey: ["batches"] }),
      qc.invalidateQueries({ queryKey: ["production-orders"] }),
    ])
  });
};
