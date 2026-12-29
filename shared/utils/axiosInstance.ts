import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

const accessToken = () =>
  localStorage.getItem("accessToken") || localStorage.getItem("token");

axiosInstance.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = accessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Reads the expiry inside a JWT. An unreadable token counts as expired. */
function isExpired(token: string) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).exp * 1000 <= Date.now() + 5000;
  } catch {
    return true;
  }
}

function signOut() {
  ["accessToken", "refreshToken", "token", "role"].forEach((k) => localStorage.removeItem(k));
  window.location.assign("/login");
}

/** One refresh at a time: requests that fail together wait for the same one. */
let refreshing: Promise<void> | null = null;

function refresh() {
  refreshing ??= axios
    .post(`${BASE_URL}/api/auth/refresh`, {
      refreshToken: localStorage.getItem("refreshToken"),
    })
    .then(({ data }) => {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
    })
    .catch((error: AxiosError) => {
      // Sign out only if the backend rejected the token, not on a network failure.
      const status = error.response?.status;
      if (status && status < 500) signOut();
      throw error;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

axiosInstance.interceptors.response.use(undefined, async (error: AxiosError) => {
  const request = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined;
  const status = error.response?.status;

  if (typeof window === "undefined" || !request || request.retried) throw error;
  if (status !== 401 && status !== 403) throw error;
  if (request.url?.includes("/api/auth/login")) throw error;

  // Spring can answer an expired token with 403, which also means "not allowed".
  const token = accessToken();
  if (status === 403 && token && !isExpired(token)) throw error;
  if (!localStorage.getItem("refreshToken")) {
    signOut();
    throw error;
  }

  await refresh();
  request.retried = true;
  return axiosInstance(request);
});

export default axiosInstance;
