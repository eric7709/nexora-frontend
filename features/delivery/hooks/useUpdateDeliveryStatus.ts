import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { deliveryApi } from "@/shared/api/productionApi";
import type {
  CreateDeliveryRequest,
  DeliverySearchCriteria,
  UpdateDeliveryStatusRequest
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { DeliveryResponse } from "../types";

export const useUpdateDeliveryStatus = () => {
  const qc = useQueryClient(); return useMutation<DeliveryResponse, ApiError, { id: number; body: UpdateDeliveryStatusRequest }>({
    mutationFn: ({ id,
      body }: { id: number; body: UpdateDeliveryStatusRequest }) => deliveryApi.updateStatus(id,
        body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deliveries"] })
  });
};
