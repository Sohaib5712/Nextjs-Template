# Folder Structure

## Rule: where does a new file go?

```
src/
├── app/                        # Next.js routing ONLY — no logic, no hooks, no services
│   ├── (auth)/                 # Public pages (no auth required)
│   │   ├── layout.tsx          # Auth layout wrapper (centered, muted bg)
│   │   └── login/page.tsx      # Server component — extract <LoginForm> as "use client"
│   ├── (protected)/            # Authenticated pages — middleware + ProtectedLayout guard
│   │   ├── layout.tsx          # "use client" — runs useMeQuery, renders AppShell
│   │   └── dashboard/page.tsx  # Server component — metadata + layout
│   ├── layout.tsx              # Root layout: fonts + AppProviders only
│   ├── page.tsx                # Redirects → /dashboard
│   ├── not-found.tsx           # 404 page
│   └── error.tsx               # "use client" error boundary
│
├── components/
│   ├── ui/                     # shadcn primitives — DO NOT edit manually, add via CLI
│   ├── common/                 # Shared reusable components used across features
│   │   ├── PageLoader.tsx      # Fullscreen spinner (used in (protected)/layout.tsx)
│   │   ├── ButtonLoader.tsx    # Button with loading state
│   │   ├── ConfirmDialog.tsx   # Destructive-action modal (AlertDialog-based)
│   │   ├── DataTable.tsx       # Generic table (sort + column toggle + skeleton + pagination)
│   │   ├── Pagination.tsx      # Page controls (used inside DataTable and standalone)
│   │   └── ErrorMessage.tsx    # Inline API error banner
│   ├── forms/                  # React Hook Form field wrappers — reduce per-form boilerplate
│   │   ├── FormInput.tsx       # Wires <Input> to RHF Controller
│   │   ├── FormSelect.tsx      # Wires <Select> to RHF Controller
│   │   ├── FormTextarea.tsx    # Wires <Textarea> to RHF Controller
│   │   └── FormError.tsx       # Standalone field error text
│   └── layouts/
│       └── AppShell.tsx        # Sticky header, theme toggle, user dropdown, logout
│
├── config/
│   └── env.ts                  # Typed env vars — all process.env access goes here
│
├── middleware.ts                # Edge: checks refresh_token cookie, redirects
│
├── providers/
│   ├── AppProviders.tsx        # QueryClientProvider + ThemeProvider + Toaster
│   └── ThemeProvider.tsx       # Thin wrapper around next-themes
│
├── queries/                    # TanStack Query hooks — one file per entity, one hook per operation
│   ├── auth/
│   │   └── useMeQuery.ts
│   └── users/
│       ├── useUsersQuery.ts
│       └── useUserQuery.ts
│       └── useCreateUserMutation.ts   ← mutations go here too
│
├── services/                   # HTTP — thin wrappers around apiClient, no UI logic
│   ├── http/
│   │   ├── apiClient.ts        # Axios instance — DO NOT import this in components directly
│   │   ├── tokenStorage.ts     # In-memory access token
│   │   └── errorMapper.ts      # AxiosError → ApiError
│   ├── auth/
│   │   └── auth.service.ts
│   └── users/
│       └── users.service.ts
│
├── shared/
│   ├── constants/
│   │   ├── routes.ts           # ROUTES object — all route strings live here
│   │   ├── queryKeys.ts        # QUERY_KEYS — all TanStack Query keys
│   │   └── httpHeaders.ts      # Custom header names
│   ├── lib/
│   │   ├── cn.ts               # cn() utility
│   │   └── date.ts             # formatDate, formatDateTime, timeAgo
│   └── types/
│       ├── api.ts              # ApiError, PaginatedResponse, PaginationParams
│       ├── auth.ts             # AuthUser, AuthTokenResponse
│       └── user.ts             # User entity
│
├── store/
│   ├── auth.store.ts           # accessToken (memory), user, setToken, logout
│   └── ui.store.ts             # sidebarOpen, toggleSidebar
│
└── validations/
    ├── auth.schema.ts          # loginSchema, forgotPasswordSchema, resetPasswordSchema
    └── users.schema.ts         # createUserSchema, updateUserSchema
```

---

## Decision rules

**New page** → `src/app/(protected)/<feature>/page.tsx` (server component, export `metadata`)

**Client interaction on that page** → extract to `src/app/(protected)/<feature>/<FeatureName>Client.tsx` or `<FeatureName>Form.tsx`

**New API entity** → one folder each in `services/`, `queries/`, `shared/types/`, `validations/`

**Shared UI used in 2+ features** → `src/components/common/`

**Feature-specific UI used in 1 place** → colocate near the page or inline in the component

**New route string** → add to `ROUTES` in `src/shared/constants/routes.ts` before using

**New query key** → add to `QUERY_KEYS` in `src/shared/constants/queryKeys.ts` before using

---

## Entities currently in this project

| Entity | Service                           | Query hooks                                         | Types                  | Validation                    |
| ------ | --------------------------------- | --------------------------------------------------- | ---------------------- | ----------------------------- |
| auth   | `services/auth/auth.service.ts`   | `queries/auth/useMeQuery.ts`                        | `shared/types/auth.ts` | `validations/auth.schema.ts`  |
| users  | `services/users/users.service.ts` | `queries/users/useUsersQuery.ts`, `useUserQuery.ts` | `shared/types/user.ts` | `validations/users.schema.ts` |

_Update this table when you add a new entity._
