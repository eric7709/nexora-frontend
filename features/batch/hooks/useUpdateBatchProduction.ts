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

export const useUpdateBatchProduction = () => {
  const qc = useQueryClient(); return useMutation<BatchResponse, ApiError, { id: number; body: UpdateBatchProductionRequest }>({
    mutationFn: ({ id,
      body }: { id: number; body: UpdateBatchProductionRequest }) => batchApi.updateProduction(id,
        body),
    onSuccess: () => Promise.all([
      qc.invalidateQueries({ queryKey: ["batches"] }),
      qc.invalidateQueries({ queryKey: ["production-orders"] }),
    ])
  });
};
