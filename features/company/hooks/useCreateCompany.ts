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

export const useCreateCompany = () => {
  const qc = useQueryClient(); return useMutation<CompanyResponseDTO, ApiError, CompanyRequestDTO>({
    mutationFn: (body: CompanyRequestDTO) => companyApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["companies"] })
  });
};
