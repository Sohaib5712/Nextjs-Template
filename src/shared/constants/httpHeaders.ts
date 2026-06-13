export const HTTP_HEADERS = {
  // Add this header to suppress the automatic error toast for a specific request:
  // apiClient.get(url, { headers: { [HTTP_HEADERS.SUPPRESS_TOAST]: "1" } })
  SUPPRESS_TOAST: "x-suppress-toast",
} as const;
