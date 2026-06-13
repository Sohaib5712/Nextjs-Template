export const QUERY_KEYS = {
  auth: {
    me: ["auth", "me"] as const,
  },
  users: {
    all: ["users"] as const,
    list: (filters?: Record<string, unknown>) => ["users", "list", filters] as const,
    detail: (id: string | number) => ["users", "detail", id] as const,
  },
} as const;
