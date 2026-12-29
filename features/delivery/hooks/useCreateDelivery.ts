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

export const useCreateDelivery = () => {
  const qc = useQueryClient(); return useMutation<DeliveryResponse, ApiError, CreateDeliveryRequest>({
    mutationFn: (body: CreateDeliveryRequest) => deliveryApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deliveries"] })
  });
};
