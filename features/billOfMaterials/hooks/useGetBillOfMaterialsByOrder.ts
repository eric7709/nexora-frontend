import { useQuery } from "@tanstack/react-query";
import { bomApi } from "@/shared/api/productionApi";
import type { ApiError } from "@/shared/utils/apiError";
import type { BillOfMaterialsResponse } from "../types";

export const useGetBillOfMaterialsByOrder = (params?: number) =>
  useQuery<BillOfMaterialsResponse, ApiError>({
    queryKey: ["billOfMaterials",
      "getByOrder",
      params],
    queryFn: () => bomApi.getByOrder(params),
    enabled: params !== undefined && params !== null,
  });
