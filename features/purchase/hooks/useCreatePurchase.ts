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

export const useCreatePurchase = () => {
  const qc = useQueryClient(); return useMutation<PurchaseResponse, ApiError, CreatePurchaseRequest>({
    mutationFn: (body: CreatePurchaseRequest) => purchaseApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchases"] })
  });
};
