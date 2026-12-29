import {
useMutation,
useQuery
} from "@tanstack/react-query";
import { authApi } from "@/shared/api/productionApi";
import type { LoginRequest } from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { StaffProfileResponse } from "../types";

export const useCurrentStaff = (enabled = true) => useQuery<StaffProfileResponse, ApiError>({
  queryKey: ["auth",
    "me"],
  queryFn: () => authApi.me(),
  enabled
});
