import {
useMutation,
useQuery
} from "@tanstack/react-query";
import { authApi } from "@/shared/api/productionApi";
import type { LoginRequest } from "../types";
import type { ApiError } from "@/shared/utils/apiError";
import type { AuthResponse } from "../types";

export const useLogin = () => useMutation<AuthResponse, ApiError, LoginRequest>({
  mutationFn: (body: LoginRequest) => authApi.login(body),
  onSuccess: (data) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken",
        data.accessToken); localStorage.setItem("refreshToken",
          data.refreshToken);
    }
  }
});
