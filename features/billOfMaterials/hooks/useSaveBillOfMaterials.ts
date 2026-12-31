import {
useMutation,
useQueryClient
} from "@tanstack/react-query";
import { bomApi } from "@/shared/api/productionApi";
import type { SaveBillOfMaterialsRequest } from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { BillOfMaterialsResponse } from "../types";

export const useSaveBillOfMaterials = () => {
  const queryClient = useQueryClient();

  return useMutation<BillOfMaterialsResponse, ApiError, SaveBillOfMaterialsRequest>({
    mutationFn: (payload: SaveBillOfMaterialsRequest) => bomApi.save(payload),
    // Saving also sends the list to the accountant, so refetch the order too.
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ["billOfMaterials"] }),
      queryClient.invalidateQueries({ queryKey: ["production-orders"] }),
    ]),
  });
};
