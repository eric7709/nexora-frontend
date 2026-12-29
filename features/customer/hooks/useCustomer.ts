import { useQuery} from "@tanstack/react-query";
import { customerApi } from "@/shared/api/productionApi";

import type { ApiError } from "@/shared/utils/apiError";
import type { CustomerResponseDTO } from "../types";

export const useCustomer = (id?: number) => useQuery<CustomerResponseDTO, ApiError>({
  queryKey: ["customers",
    id],
  queryFn: () => customerApi.get(id as number),
  enabled: Number.isFinite(id)
});
