import { useQuery } from "@tanstack/react-query";
import { authService } from "@/services/auth/auth.service";
import { QUERY_KEYS } from "@/shared/constants/queryKeys";

export function useMeQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.auth.me,
    queryFn: () => authService.me(),
    // No retry — the Axios interceptor handles token refresh automatically.
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
