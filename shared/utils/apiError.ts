import axios,
{ type AxiosError } from "axios";

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  statusCode?: number;
  timestamp?: string;
  path?: string;
}

export type ApiError = AxiosError<ApiErrorResponse>;

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const apiError = error as ApiError;
    const message = apiError.response?.data?.message ?? apiError.response?.data?.error;
    if (message) return message;
    if (!apiError.response) {
      return "Unable to reach the server. Check your connection and try again.";
    }
  }
  return fallback;
}
