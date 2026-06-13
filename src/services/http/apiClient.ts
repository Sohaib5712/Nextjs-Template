import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import { toast } from "sonner";
import { env } from "@/config/env";
import { tokenStorage } from "./tokenStorage";
import { mapAxiosError } from "./errorMapper";
import { HTTP_HEADERS } from "@/shared/constants/httpHeaders";
import type { ApiError } from "@/shared/types/api";
import type { AuthTokenResponse } from "@/shared/types/auth";

export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: 30_000,
  withCredentials: true, // Required: sends the httpOnly refresh_token cookie
});

// Attach Bearer access token on every request
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers ??= {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Silent refresh logic ──────────────────────────────────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
}
// ─────────────────────────────────────────────────────────────────────────────

apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config as AxiosRequestConfig & { _retry?: boolean };
    const apiError: ApiError = mapAxiosError(err);

    // Attempt silent token refresh on 401
    if (apiError.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue this request until refresh resolves
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers = {
              ...originalRequest.headers,
              Authorization: `Bearer ${token}`,
            };
            return apiClient(originalRequest);
          })
          .catch(Promise.reject.bind(Promise));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post<AuthTokenResponse>(
          `${env.API_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        tokenStorage.setAccessToken(data.accessToken);
        processQueue(null, data.accessToken);

        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${data.accessToken}`,
        };
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStorage.clearAccessToken();
        if (typeof window !== "undefined") {
          window.location.assign("/login");
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Show error toast unless the caller suppressed it
    const headers = (err?.config?.headers ?? {}) as Record<string, string>;
    const suppressToast = headers[HTTP_HEADERS.SUPPRESS_TOAST] === "1";
    if (!suppressToast && apiError.status !== 401) {
      toast.error(apiError.message);
    }

    return Promise.reject(apiError);
  },
);
