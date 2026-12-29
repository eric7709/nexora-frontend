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

export const useCreateProduct = () => {
  const qc = useQueryClient(); return useMutation<ProductResponseDTO, ApiError, ProductRequestDTO>({
    mutationFn: (body: ProductRequestDTO) => productApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] })
  });
};
