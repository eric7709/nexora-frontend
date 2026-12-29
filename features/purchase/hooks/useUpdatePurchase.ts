import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { purchaseApi } from "@/shared/api/productionApi";
import type {
  CreatePurchaseRequest,
  UpdatePurchaseRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PurchaseResponse } from "../types";

export const useUpdatePurchase = () => {
  const qc = useQueryClient(); return useMutation<PurchaseResponse, ApiError, { id: number; body: UpdatePurchaseRequest }>({
    mutationFn: ({ id,
      body }: { id: number; body: UpdatePurchaseRequest }) => purchaseApi.update(id,
        body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchases"] })
  });
};
