import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { productApi } from "@/shared/api/productionApi";
import type {
  ProductRequestDTO,
  ProductSearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { ProductResponseDTO } from "../types";

export const useProduct = (id?: number) => useQuery<ProductResponseDTO, ApiError>({
  queryKey: ["products",
    id],
  queryFn: () => productApi.get(id as number),
  enabled: Number.isFinite(id)
});
