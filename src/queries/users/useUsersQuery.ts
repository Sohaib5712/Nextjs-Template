import { useQuery } from "@tanstack/react-query";
import { usersService } from "@/services/users/users.service";
import { QUERY_KEYS } from "@/shared/constants/queryKeys";
import type { PaginationParams } from "@/shared/types/api";

export function useUsersQuery(params?: PaginationParams) {
  return useQuery({
    queryKey: QUERY_KEYS.users.list(params),
    queryFn: () => usersService.getAll(params),
  });
}
