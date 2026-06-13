# Next.js Template

Production-ready Next.js 15 starter with App Router, JWT auth, and a full component set.

## Stack

- **Next.js 15** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** · **shadcn/ui** · **Lucide React**
- **Axios** + **TanStack Query v5** — data fetching with silent token refresh
- **Zustand v5** — global state
- **React Hook Form v7** + **Zod v3** — forms and validation
- **TanStack Table v8** — data tables
- **next-themes** — dark mode · **Sonner** — toasts
- **Husky** + **lint-staged** + **Prettier** — code quality

## Getting Started

```bash
pnpm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL in .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable              | Description                  |
| --------------------- | ---------------------------- |
| `NEXT_PUBLIC_API_URL` | Base URL of your backend API |

## Auth

- Access token stored **in memory** (not localStorage)
- Refresh token in **httpOnly cookie** (set by the backend)
- Silent token refresh handled automatically in `src/services/http/apiClient.ts`
- Route protection via Next.js middleware (`src/middleware.ts`) + client-side layout guard

## Project Structure

See `.claude/docs/structure.md` for the full folder map and file placement rules.

## Adding a New Feature

See `.claude/docs/patterns.md` for the step-by-step pattern (service → query hook → page).

## Scripts

```bash
pnpm dev        # Start dev server (Turbopack)
pnpm build      # Production build
pnpm lint       # ESLint
pnpm format     # Prettier
```
