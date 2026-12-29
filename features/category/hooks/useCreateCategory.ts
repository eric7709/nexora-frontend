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

export const useCreateCategory = () => {
  const qc = useQueryClient(); return useMutation<CategoryResponseDTO, ApiError, CategoryRequestDTO>({
    mutationFn: (body: CategoryRequestDTO) => categoryApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] })
  });
};
