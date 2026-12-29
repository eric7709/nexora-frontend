import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { categoryApi } from "@/shared/api/productionApi";
import type {
  CategoryRequestDTO,
  CategorySearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { CategoryResponseDTO } from "../types";

export const useCategory = (id?: number) => useQuery<CategoryResponseDTO, ApiError>({
  queryKey: ["categories",
    id],
  queryFn: () => categoryApi.get(id as number),
  enabled: Number.isFinite(id)
});
