import {
useMutation,
useQuery,
keepPreviousData,
useQueryClient
} from "@tanstack/react-query";
import { customerApi } from "@/shared/api/productionApi";
import type {
  CustomerRequestDTO,
  CustomerSearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { PageResponse } from "@/features/common/types";
import type { CustomerResponseDTO } from "../types";

export const useSearchCustomers = (criteria: CustomerSearchCriteria = {}) => useQuery<PageResponse<CustomerResponseDTO>, ApiError>({
  queryKey: ["customers",
    criteria],
  queryFn: () => customerApi.search(criteria),
  placeholderData: keepPreviousData
});
