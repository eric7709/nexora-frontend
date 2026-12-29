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

export const usePurchasesByOrder = (orderId?: number) => useQuery<PurchaseResponse[], ApiError>({
  queryKey: ["purchases",
    orderId],
  queryFn: () => purchaseApi.byOrder(orderId as number),
  enabled: Number.isFinite(orderId)
});
