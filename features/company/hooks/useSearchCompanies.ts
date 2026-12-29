import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { companyApi } from "@/shared/api/productionApi";
import type {
  CompanyRequestDTO,
  CompanySearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { CompanyResponseDTO } from "../types";

export const useSearchCompanies = (criteria: CompanySearchCriteria = {}) => useQuery<PageResponse<CompanyResponseDTO>, ApiError>({
  queryKey: ["companies",
    criteria],
  queryFn: () => companyApi.search(criteria),
  placeholderData: keepPreviousData
});
