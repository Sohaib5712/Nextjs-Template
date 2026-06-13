# Code Conventions

Reference when unsure about naming, file structure, or style.

---

## Naming

| Thing              | Convention                       | Example                                |
| ------------------ | -------------------------------- | -------------------------------------- |
| Components         | PascalCase                       | `UserCard.tsx`, `CreateUserForm.tsx`   |
| Hooks              | camelCase with `use` prefix      | `useUsersQuery.ts`, `useAuthStore.ts`  |
| Services           | camelCase object + `.service.ts` | `usersService`, `auth.service.ts`      |
| Types / interfaces | PascalCase                       | `User`, `ApiError`, `AuthUser`         |
| Zod schemas        | camelCase + `Schema`             | `createUserSchema`, `loginSchema`      |
| Inferred Zod types | PascalCase + `FormData`          | `CreateUserFormData`, `LoginFormData`  |
| Constants          | SCREAMING_SNAKE_CASE             | `ROUTES`, `QUERY_KEYS`, `HTTP_HEADERS` |
| Files              | kebab-case for non-components    | `auth.service.ts`, `token-storage.ts`  |
| Folders            | kebab-case                       | `users/`, `auth/`                      |

---

## Exports

- **Components** → named export (not default), except `page.tsx` and `layout.tsx` (Next.js requires default)
- **Services** → named export as a const object: `export const usersService = { ... }`
- **Hooks** → named export as a function: `export function useUsersQuery() { ... }`
- **Types** → named export: `export interface User { ... }`
- **Schemas** → named export: `export const loginSchema = z.object({ ... })`
- No barrel re-exports (`index.ts`) inside feature folders — import directly from the source file

---

## Tailwind

- Use Tailwind utility classes directly on elements — no CSS modules, no `style={}`
- Use `cn()` from `src/shared/lib/cn.ts` for conditional/merged classes
- Responsive: mobile-first (`sm:`, `md:`, `lg:`)
- Spacing: use Tailwind scale (`p-4`, `gap-2`, `space-y-4`) — no arbitrary values unless necessary
- Colors: use CSS variables via Tailwind theme tokens (`bg-primary`, `text-muted-foreground`) — no hardcoded hex

---

## TypeScript

- No `any` — use `unknown` + type guard, or a proper interface
- Prefer `interface` over `type` for object shapes
- Use `type` for unions, intersections, and mapped types
- Always export inferred Zod types: `export type LoginFormData = z.infer<typeof loginSchema>`
- Function return types: add when the return is non-obvious or complex
- Generic components: use `<T extends FieldValues>` pattern (see `FormInput.tsx`)

---

## React / Next.js

- `"use client"` must be the **first line** — above all imports
- Page components (`page.tsx`) are server components by default — export `metadata` from them
- Extract all `useState`/`useEffect`/event handlers into a separate `*Client.tsx` or `*Form.tsx`
- Never import from `src/services/` or `src/store/` inside `page.tsx` — those are client-side

```tsx
// ✅ Correct pattern
// page.tsx (server component)
export const metadata = { title: "Users" };
export default function UsersPage() {
  return <UsersClient />;
}

// UsersClient.tsx ("use client")
"use client";
export function UsersClient() {
  const { data } = useUsersQuery();
  ...
}
```

---

## Comments

Only add a comment when the **why** is non-obvious:

- Hidden constraint or business rule
- Workaround for a specific bug
- Invariant that would surprise a future reader

**Do not** add:

- Comments that describe what the code does (good naming does that)
- JSDoc on every function
- `// TODO` or `// FIXME` without a linked issue

---

## Error Handling

- API errors: `apiClient` automatically shows a Sonner toast — do not duplicate the toast in the component
- Form errors: use `<ErrorMessage message={error} />` for top-level errors; `<FormMessage />` (auto) for field errors
- Async functions: use `try/catch`, set local error state, never swallow errors silently
- `console.error` is OK in `useEffect` or error boundaries; `console.log` is not OK in committed code

---

## Import Order (ESLint enforced)

1. React / Next.js imports
2. Third-party packages
3. Internal aliases (`@/components/...`, `@/services/...`)
4. Relative imports (`./foo`, `../bar`)

---

## File Size

- Keep components under ~150 lines. If longer, split into sub-components or extract logic into a hook.
- Keep services under ~80 lines. If more endpoints are needed, add them but keep the file cohesive (one entity).
