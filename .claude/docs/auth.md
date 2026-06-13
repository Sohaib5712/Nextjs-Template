# Auth Flow

Read this before touching anything related to authentication, tokens, or middleware.

---

## Token Strategy

| Token         | Storage                                             | Who sets it                                                         |
| ------------- | --------------------------------------------------- | ------------------------------------------------------------------- |
| Access token  | **In-memory** (`src/services/http/tokenStorage.ts`) | Frontend — received from `POST /auth/login` or `POST /auth/refresh` |
| Refresh token | **httpOnly cookie**                                 | Backend only — frontend never reads or writes it                    |

The access token is NOT in `localStorage`. On page refresh it is lost — the silent refresh flow recovers it automatically.

---

## Silent Refresh Flow (already implemented in `apiClient.ts`)

```
Request → 401 response
  ↓
Is a refresh already in progress?
  YES → queue this request, wait for refresh to finish, then retry
  NO  → call POST /auth/refresh (browser sends httpOnly cookie automatically)
          ↓
        Refresh succeeded?
          YES → store new access token in tokenStorage
                update Zustand (setToken)
                retry all queued requests
          NO  → clear tokenStorage
                redirect to /login
```

This is handled entirely by `src/services/http/apiClient.ts`. Do not duplicate this logic.

---

## Route Protection (two layers)

### Layer 1 — Next.js Middleware (server-side, `src/middleware.ts`)

- Runs at the Edge before the page renders
- Checks for `refresh_token` cookie presence
- If missing on a protected route → redirects to `/login?from=<path>`
- If present on a public route (login) → redirects to `/dashboard`
- **Cannot** check the access token (it's in memory, not in a cookie)

### Layer 2 — ProtectedLayout (client-side, `src/app/(protected)/layout.tsx`)

- Calls `useMeQuery()` → hits `GET /auth/me`
- If no access token in memory → Axios gets 401 → interceptor silently refreshes → retries
- If refresh fails → `isError = true` → redirects to `/login`
- While loading → renders `<PageLoader />`
- On success → stores user in `useAuthStore`, renders `<AppShell>`

---

## Auth Store (`src/store/auth.store.ts`)

```ts
// Reading user in a component:
const user = useAuthStore((s) => s.user);

// Reading token:
const token = useAuthStore((s) => s.accessToken);

// Setting token after login:
useAuthStore.getState().setToken(accessToken);

// Logout from a component or service:
useAuthStore.getState().logout();
window.location.assign(ROUTES.LOGIN);
```

Do NOT read the token from the store to gate API calls — `apiClient` reads from `tokenStorage` directly.

---

## Login Flow

```
User submits login form
  → authService.login({ email, password })
  → POST /auth/login
  → Backend returns { accessToken } + sets refresh_token cookie
  → Frontend: useAuthStore.getState().setToken(accessToken)
  → router.replace(ROUTES.DASHBOARD)
```

## Logout Flow

```
User clicks logout
  → authService.logout()     (optional — tells backend to invalidate cookie)
  → useAuthStore.getState().logout()   (clears accessToken in memory + Zustand)
  → window.location.assign(ROUTES.LOGIN)   (hard redirect to clear React state)
```

---

## Adding a New Protected Route

1. Create `src/app/(protected)/<feature>/page.tsx` — the middleware and layout automatically protect it.
2. Add the route string to `ROUTES` in `src/shared/constants/routes.ts`.
3. No other auth config needed.

## Adding a New Public Route

1. Create `src/app/(auth)/<feature>/page.tsx` OR a top-level `src/app/<feature>/page.tsx`.
2. Add the path to the `PUBLIC_PATHS` array in `src/middleware.ts`.
3. Add the route string to `ROUTES`.

---

## Cookie Name

The middleware checks for a cookie named `refresh_token`. If the backend uses a different name, update line 5 of `src/middleware.ts`:

```ts
const REFRESH_COOKIE = "refresh_token"; // ← change this to match backend
```
