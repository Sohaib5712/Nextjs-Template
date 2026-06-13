import type { AxiosError } from "axios";
import type { ApiError } from "@/shared/types/api";

export function mapAxiosError(err: AxiosError): ApiError {
  const status = err.response?.status ?? 0;
  const responseData = err.response?.data as Record<string, unknown> | undefined;

  const message =
    (responseData?.message as string) ||
    (responseData?.error as string) ||
    err.message ||
    "An unexpected error occurred.";

  const errors = responseData?.errors as Record<string, string[]> | undefined;

  return { message, status, errors };
}
