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

### Color rule — strictly enforced

**Never use hardcoded Tailwind palette colors.** No `text-red-500`, `bg-blue-600`, `border-gray-200`, etc.

All colors come from CSS variables defined in `src/app/globals.css` and mapped to Tailwind tokens via `@theme inline`. Use those tokens exclusively.

| Token                                        | Use for                                                          |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `bg-background` / `text-foreground`          | Page background and body text                                    |
| `bg-card` / `text-card-foreground`           | Card surfaces                                                    |
| `bg-primary` / `text-primary-foreground`     | Primary actions, buttons                                         |
| `bg-secondary` / `text-secondary-foreground` | Secondary actions                                                |
| `bg-muted` / `text-muted-foreground`         | Subtle backgrounds, placeholder text, helper text                |
| `bg-accent` / `text-accent-foreground`       | Hover states, highlights                                         |
| `text-destructive` / `bg-destructive`        | Errors, delete actions                                           |
| `border-border`                              | All borders (or just `border` — it defaults to `--color-border`) |
| `bg-input`                                   | Input field backgrounds                                          |
| `ring-ring`                                  | Focus rings                                                      |
| `bg-popover` / `text-popover-foreground`     | Dropdowns, tooltips, popovers                                    |

```tsx
// ✅ Correct
<p className="text-muted-foreground">Helper text</p>
<div className="bg-destructive/10 text-destructive">Error state</div>
<button className="bg-primary text-primary-foreground">Submit</button>

// ❌ Wrong — hardcoded palette colors
<p className="text-gray-500">Helper text</p>
<div className="bg-red-100 text-red-600">Error state</div>
<button className="bg-blue-600 text-white">Submit</button>
```

Opacity modifiers are fine: `bg-primary/90`, `text-destructive/80`, `bg-muted/50`.

### shadcn/ui component rule

Always check if shadcn has a component before building one from scratch.

```bash
# Check what's available
npx shadcn@latest add --help

# Add a component
npx shadcn@latest add dialog
npx shadcn@latest add tooltip
npx shadcn@latest add sheet
```

The component lands in `src/components/ui/`. Use it directly — do not wrap it in another component unless adding significant behaviour.

If you need a component that combines shadcn primitives with app logic (e.g. a confirmation dialog with specific copy), put it in `src/components/common/`, not `src/components/ui/`.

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
