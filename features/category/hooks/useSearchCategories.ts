import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { categoryApi } from "@/shared/api/productionApi";
import type {
  CategoryRequestDTO,
  CategorySearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { CategoryResponseDTO } from "../types";

export const useSearchCategories = (criteria: CategorySearchCriteria = {}) => useQuery<PageResponse<CategoryResponseDTO>, ApiError>({
  queryKey: ["categories",
    criteria],
  queryFn: () => categoryApi.search(criteria),
  placeholderData: keepPreviousData
});
