import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { productApi } from "@/shared/api/productionApi";
import type {
  ProductRequestDTO,
  ProductSearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { ProductResponseDTO } from "../types";

export const useSearchProducts = (criteria: ProductSearchCriteria = {}) => useQuery<PageResponse<ProductResponseDTO>, ApiError>({
  queryKey: ["products",
    criteria],
  queryFn: () => productApi.search(criteria),
  placeholderData: keepPreviousData
});
