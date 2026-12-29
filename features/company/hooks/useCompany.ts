import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { companyApi } from "@/shared/api/productionApi";
import type {
  CompanyRequestDTO,
  CompanySearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { CompanyResponseDTO } from "../types";

export const useCompany = (id?: number) => useQuery<CompanyResponseDTO, ApiError>({
  queryKey: ["companies",
    id],
  queryFn: () => companyApi.get(id as number),
  enabled: Number.isFinite(id)
});
