# Tech Stack Reference

Use this to decide which library to reach for. Do not substitute alternatives.

## Core

| Concern       | Library                    | Notes                                                                 |
| ------------- | -------------------------- | --------------------------------------------------------------------- |
| Framework     | Next.js 15 (App Router)    | No Pages Router                                                       |
| Language      | TypeScript 5 strict        | `noImplicitAny`, `strictNullChecks`                                   |
| Styling       | Tailwind CSS v4            | Config via CSS variables, no `tailwind.config.js`                     |
| UI primitives | shadcn/ui (new-york style) | Add via `npx shadcn@latest add <name>`, lands in `src/components/ui/` |
| Icons         | lucide-react               | No heroicons, no react-icons                                          |

## Data & State

| Concern                | Library                                    | Notes                                                  |
| ---------------------- | ------------------------------------------ | ------------------------------------------------------ |
| HTTP                   | Axios via `src/services/http/apiClient.ts` | Interceptors for auth + error handling already wired   |
| Server state / caching | TanStack Query v5                          | Query keys live in `src/shared/constants/queryKeys.ts` |
| Client / global state  | Zustand v5                                 | Stores in `src/store/`                                 |
| Auth token (access)    | In-memory via `tokenStorage.ts`            | NOT localStorage — see `auth.md`                       |

## Forms & Validation

| Concern          | Library                 | Notes                                                      |
| ---------------- | ----------------------- | ---------------------------------------------------------- |
| Forms            | React Hook Form v7      | Use `<Form>` from `src/components/ui/form.tsx`             |
| Validation       | Zod v3                  | Schemas in `src/validations/`, always export inferred type |
| Form resolver    | @hookform/resolvers v3  | `zodResolver(schema)`                                      |
| Field components | `src/components/forms/` | Use these, not raw `<Input>` inside forms                  |

## UI Utilities

| Concern         | Library                       | Notes                                                                |
| --------------- | ----------------------------- | -------------------------------------------------------------------- |
| Toasts          | sonner                        | `toast.success()` / `toast.error()` — already in AppProviders        |
| Tables          | @tanstack/react-table v8      | Use via `<DataTable>` in `src/components/common/DataTable.tsx`       |
| Date formatting | date-fns v3                   | Use helpers in `src/shared/lib/date.ts`, not direct date-fns imports |
| Class merging   | clsx + tailwind-merge         | Always via `cn()` from `src/shared/lib/cn.ts`                        |
| Dark mode       | next-themes                   | Already wired in `AppProviders` + `ThemeProvider`                    |
| Font            | next/font — Geist Sans + Mono | Variables: `--font-geist-sans`, `--font-geist-mono`                  |

## Dev Tools

| Tool                          | Purpose                                       |
| ----------------------------- | --------------------------------------------- |
| Husky v9 + lint-staged        | Pre-commit: ESLint + Prettier on staged files |
| Prettier                      | Formatting — config in `.prettierrc`          |
| ESLint (next/core-web-vitals) | Config in `eslint.config.mjs`                 |
| TanStack Query Devtools       | Dev-only, rendered in `AppProviders`          |

---

## Adding a New shadcn Component

```bash
npx shadcn@latest add <component-name>
# e.g. npx shadcn@latest add dialog
```

The component lands in `src/components/ui/`. Do not write shadcn components by hand.

## Adding a New Package

```bash
pnpm add <package>          # runtime dependency
pnpm add -D <package>       # dev dependency
```

After adding, update this file with the new entry.
