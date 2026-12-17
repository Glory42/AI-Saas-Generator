---
title: Frontend
description: React SPA layout, routing, data fetching, guards and design tokens.
---

The web app lives in `apps/web` and is built with React 19, Vite, TanStack Router (file-based
routing), TanStack Query and Tailwind CSS v4.

## Layout

```text
src/
  routes/                     # TanStack Router file-based routes (thin: guards + page component)
  features/<feature>/
    api.ts                    # apiRequest() calls, responses validated with Zod
    hooks/use<Thing>.ts       # React Query hooks + a <feature>Keys factory
    components/               # feature-scoped UI
    pages/                    # page components wired to routes
  components/ui/              # shared primitives (button, input, card, badge, dialog, toaster…)
  components/layout/          # AppNavbar, AppFooter, NotFoundPage, RouteErrorBoundary
  lib/
    api-client.ts             # apiRequest<T>(): credentials, timeout, ApiError parsing
    query-client.ts           # QueryClient defaults and global error handling
    router/auth-guards.ts     # requireAuthenticatedUser / requireGuestUser / requireAdminUser
    format.ts  utils.ts       # formatters, cn()
  types/api.ts                # Zod schemas mirroring the API contract + inferred types
```

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public (redirects signed-in users to `/studio`) | Landing page with the template showcase |
| `/login`, `/register` | Guests only | Cookie session sign-in / account creation |
| `/studio` | Authenticated | Upload a photo, pick a style, generate and download |
| `/gallery` | Authenticated | All uploaded images with their latest completed result |
| `/gallery/$imageId` | Authenticated | Original image, generate another style, all generations |
| `/settings` | Authenticated | Usage stats, profile, password, sessions, delete account |
| `/admin` | Admin only | System stats, user management, audit log |

Route files stay thin. `beforeLoad` runs auth guards, `loader` prefetches Query data, and
`validateSearch` parses search params (for example admin pagination/search). Documentation is
linked from the navbar/footer via `VITE_DOCS_URL`; the Astro docs site remains the single source
of truth rather than embedding a second docs system.

## Data fetching

- Use `apiRequest<T>()` from `lib/api-client.ts` only — never raw `fetch` in components. It sends
  credentials, handles timeouts and maps the API's error envelope to `ApiError` with `status`,
  `code` and `details`.
- Parse every response with the Zod schemas in `types/api.ts` before it reaches UI code.
- Every hooks file exports a `<feature>Keys` factory (for example `authKeys`, `templateKeys`) and
  invalidates the narrowest key that changed, never a whole namespace.
- A 401 response clears the cached session and lets guards redirect to `/login`. Mutations that
  render inline errors opt out of global error toasts with `meta: { silent: true }`.

## Auth guards

- `requireAuthenticatedUser` ensures the session query has loaded; redirects to `/login` with a
  safe internal `redirect` search param when signed out.
- `requireGuestUser` sends signed-in users to `/studio`.
- `requireAdminUser` requires authentication and `user.role === "admin"`, otherwise redirects.
- `getSafeRedirectPath` only accepts same-origin absolute paths, so `?redirect=` cannot bounce users
  off-site.

## Styling

Tailwind CSS v4 with design tokens defined in `src/index.css` (`bg-background`, `text-foreground`,
`text-muted-foreground`, `border-border`, `bg-primary`, `bg-accent`, …). Use `cn()` for conditional
classes and avoid hardcoded hex colours in components. The visual direction is an editorial studio
look — warm paper background, ink typography, hairline rules, sharp edges and a vermilion accent —
rather than generic gradient/glassmorphism SaaS templates.
