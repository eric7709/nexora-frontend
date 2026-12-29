import {
useMutation,
useQuery,
useQueryClient
} from "@tanstack/react-query";
import { customerApi } from "@/shared/api/productionApi";
import type {
  CustomerRequestDTO,
  CustomerSearchCriteria
} from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { CustomerResponseDTO } from "../types";

export const useCreateCustomer = () => {
  const qc = useQueryClient(); return useMutation<CustomerResponseDTO, ApiError, CustomerRequestDTO>({
    mutationFn: (body: CustomerRequestDTO) => customerApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] })
  });
};
