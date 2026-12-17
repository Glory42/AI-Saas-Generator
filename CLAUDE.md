# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

AI SaaS Generator turns ordinary product photos into marketing-ready shots. A user uploads an
**Image**, picks a **Template** (studio-clean, Instagram promo, lifestyle outdoor…) and the API
produces a **Generation** with a tiered AI pipeline, a per-user result cache and a daily quota.
Admins get system stats, user management and an audit log. Domain terms are defined in
`CONTEXT.md`; the HTTP contract is generated from the NestJS OpenAPI metadata into
`apps/docs/public/openapi.json` and documented under `apps/docs/src/content/docs/api/`.

## Commands

### Root
```bash
docker compose up -d postgres   # local stand-in for Supabase Postgres on :5433 (dev + test dbs)
bun run install:all             # install root/web deps and api npm deps
bun run dev                     # api (:5000) + web (:5173) together
bun run dev:docs                # docs site (:4321)
bun run docs:generate           # regenerate apps/docs/public/openapi.json
bun run typecheck | lint | test # run across both apps
```

### Backend (`apps/api/`, Node.js + npm)
```bash
npm run dev              # Nest watch mode (port 5000)
npm run build            # compile to dist/ (nest build)
npm run start            # run compiled API (node dist/main.js)
npm run typecheck        # tsc --noEmit
npm run lint             # ESLint (max 300 lines per file)
npm run lint:arch        # layer boundary check (rules below)
npm run test:unit        # pure unit tests (Vitest), no DB
npm run test:integration # HTTP tests against TEST_DATABASE_URL (local Postgres)
npm run db:generate      # drizzle-kit generate after editing an *.entity.ts
npm run db:migrate       # apply migrations to DATABASE_URL
```

### Docs (`apps/docs/`, Astro + npm)
```bash
npm run dev              # Astro docs site on :4321
npm run build            # static build to dist/ (copies public/openapi.json)
npm run typecheck        # astro check
npm run test             # validates public/openapi.json
```
Regenerate the OpenAPI spec after backend contract changes with `bun run docs:generate`
(runs `npm --prefix apps/api run docs:generate`).

### Frontend (run from `apps/web/`)
```bash
bun run dev              # Vite (port 5173, proxies /api to :5000)
bun run typecheck        # tsr generate + tsc -b
bun run lint             # ESLint
bun run test             # Vitest
bun run build            # tsr generate + tsc -b + vite build
bun run routes:generate  # regenerate the TanStack Router tree after adding/renaming routes
```

## Environment

`apps/api/.env` (see `apps/api/.env.example`). Only `DATABASE_URL` and `JWT_ACCESS_SECRET` are
required in development. The Nest config layer validates env with Zod (`@nestjs/config`), and
rate limits (`API_RATE_LIMIT`, `CREDENTIAL_RATE_LIMIT`) are configurable too. In production `DATABASE_URL` is the Supabase project's pooled Postgres
connection string; locally it points at the Docker Postgres. **Never run tests against Supabase.**

Without `GEMINI_API_KEY` the API uses the **local preview** strategy
(a deterministic `sharp` filter per template); without Cloudinary credentials it stores files on
disk under `apps/api/storage/` and serves them from `/api/files/*`. Production requires both.

`apps/web/.env`: `VITE_API_BASE_URL` (empty in dev, the Vite proxy handles `/api`) and
`VITE_DOCS_URL` (docs site linked from the navbar/footer, default `http://localhost:4321`).

`apps/docs`: Astro + Starlight documentation site with `@scalar/astro` interactive API reference.
Content lives in `apps/docs/src/content/docs/` (getting started, architecture + ADRs, development,
API overview). The generated OpenAPI spec lives at `apps/docs/public/openapi.json` and is served
by the API at `GET /api/openapi.json`. Docs content is the single source of truth; the web app
only links to it.

## Architecture

### Request flow
```
Browser → Vite dev server (proxies /api) → NestJS on Node.js (Express adapter, port 5000)
                                                 ↓
                 helmet · CORS allow-list · trusted-origin check · pino-http · rate limits
                                                 ↓
                    AuthGuard / OptionalAuthGuard / AdminGuard (JWT cookie, transparent refresh)
                                                 ↓
                              controller → service → repository (Nest DI)
                                                 ↓                      ↓
                         modules/ai · modules/storage (global)   Drizzle → Supabase Postgres
```

### Backend layout (`apps/api/src`)
```
main.ts                      # Nest bootstrap + graceful shutdown (Node.js)
app.ts                       # Express middleware, global exception filter, 404/error fallbacks
app.module.ts                # Root module: ConfigModule + database/storage/ai/feature modules
commons/                     # errors, guards, filters, pipes, validation, logger, HTTP helpers
config/env.ts                # Zod-validated env loaded through @nestjs/config
database/                    # DatabaseModule (typed Drizzle DATABASE token), entities barrel, migrate runner
modules/
  <module>/
    <module>.module.ts        # Nest module wiring providers/imports/exports
    <module>.controller.ts    # @Controller + decorators; no repositories or DB imports
    <module>.service.ts       # @Injectable business rules, throws AppError subclasses
    dto/                      # Zod schemas for params/body/query
    policies/                 # pure rule functions (password, quota, lockout) — unit tested
    helpers/                  # pure mappers and utilities
    repositories/             # @Injectable Drizzle queries, no business rules
    services/                 # sub-services when the facade grows
modules/ai/                   # AI strategy chain (gemini-image → hybrid → local-preview)
modules/storage/             # StorageProvider (cloudinary / local disk) + files controller
openapi/                     # Swagger DocumentBuilder config, Zod response schemas, spec generator
```

**Nest conventions:**
- Use constructor dependency injection everywhere; no static service/repository classes.
- Validate request input with `ZodValidationPipe` and DTO schemas; keep the existing `AppError` hierarchy for business errors and let `AppExceptionFilter` format responses.
- Apply auth with `@UseGuards(AuthGuard)` (`OptionalAuthGuard` for public session lookup, `AdminGuard` after auth).
- Global modules: `DatabaseModule`, `StorageModule`, `AiModule`, `AuditModule`. Use `@Inject(DATABASE)` / `@Inject(STORAGE)` for provider tokens.
- Requests never touch repositories from controllers; services own business rules.

**Layer rules (`npm run lint:arch`):**
- Controllers must not import repositories or the database directly.
- Repositories must not import services, controllers or other modules' services.
- Services must not import controllers.
- DTOs, policies and helpers must not import services, repositories or controllers.

**Errors:** services throw `AppError` subclasses from `commons/errors/app-error.ts`
(`NotFoundError`, `QuotaExceededError`, …). `commons/errors/error-response.ts` and
`AppExceptionFilter` turn them into `{ error: { message, code, details } }`. Unknown errors are
logged and returned as a bare 500.

**Auth:** `AuthGuard` sets `req.user` (`{ id, email, username, role }`) and `req.session`
(`{ id }`). `OptionalAuthGuard` does the same without failing. `AdminGuard` must run after
`AuthGuard`. Ownership checks live in services (`ImagesService.getOwned(userId, id)`), never in
middleware.

**Audit log:** `AuditService.record(...)` is fire-and-forget; it must never fail the request.
Action names are dotted: `auth.login`, `auth.login_failed`, `image.uploaded`, `image.generated`,
`admin.user.role_changed`, …

**AI pipeline:** `GenerationsService` builds a cache key (`helpers/cache-key.helper.ts`), checks
the per-user cache, checks the daily quota (`policies/quota.policy.ts`), then calls `AiService.run`
which tries the strategy chain from `modules/ai`: `gemini-image` (tier picks the model) → `hybrid`
(Gemini writes a prompt, an external renderer draws it) → error. With no API key the chain is just
`local-preview`. Every strategy returns `{ buffer, mimeType, strategy, costUsd }`.

**Storage:** always go through the injected `STORAGE` provider (`StorageProvider`) built by
`StorageModule`. Keys are `uploads/<userId>/<uuid>.webp` and
`generations/<userId>/<uuid>.<ext>`. Never put emails or other PII in keys.

**Runtime:** `apps/api` runs on Node.js 24+ with npm (`package-lock.json`). No Bun-specific APIs.
`npm run db:migrate` loads `.env` for the CLI; the server loads it through `@nestjs/config`.
Integration tests use Vitest and refuse to run against a non-local database.

### Frontend layout (`apps/web/src`)
```
routes/                     # TanStack Router file-based routes (thin: guards + page component)
features/<feature>/
  api.ts                    # apiRequest() calls, responses validated with Zod
  hooks/use<Thing>.ts       # React Query hooks + a <feature>Keys factory
  components/               # feature-scoped UI
  pages/                    # page components wired to routes
components/ui/              # shared primitives (button, input, card, badge, dialog, toaster…)
components/layout/          # AppNavbar, AppFooter
lib/
  api-client.ts             # apiRequest<T>(): credentials, timeout, ApiError parsing
  query-client.ts           # QueryClient defaults
  router/auth-guards.ts     # requireAuthenticatedUser / requireGuestUser / requireAdminUser
  format.ts  utils.ts       # formatters, cn()
types/api.ts                # Zod schemas mirroring the generated OpenAPI contract + inferred types
```

**Routing:** use `beforeLoad` for guards, `loader` + `ensureQueryData` for prefetch,
`validateSearch` for search params. Run `bun run routes:generate` after touching `src/routes/`.

**API calls:** `apiRequest<T>()` only, never raw `fetch`. Parse responses with the schemas in
`types/api.ts`.

**Query keys:** every hooks file exports a `<feature>Keys` factory. Invalidate the narrowest key
that changed, never a whole namespace.

**Styling:** Tailwind CSS v4 with the tokens in `index.css` (`bg-background`, `text-foreground`,
`text-muted-foreground`, `border-border`, `bg-primary`…). Use `cn()` for conditional classes.
No hardcoded hex colors in components.

## Conventions

- Conventional Commits (`feat(api): …`, `fix(web): …`, `refactor(images): …`).
- API uses Node.js + npm (`apps/api/package-lock.json`); root/web tooling uses Bun. No yarn lockfiles.
- No `any`, no `@ts-ignore`, no non-null `!` on external data. Parse it with Zod.
- One comment line max per comment; explain *why*, not what.
- Max 300 lines per backend file, 330 per frontend file (ESLint `max-lines`).
- New list endpoints are paginated from day one and bounded server-side.
- Independent awaits go in `Promise.all`; never loop a query per row.
- Every new table column used in `WHERE`/`JOIN` gets an index in its entity.

## Adding a backend module

1. Create `src/modules/<module>/` with module, controller, service, repositories, dto and register it in `app.module.ts`.
2. If it has tables, add `<module>.entity.ts` and export it from
   `src/database/entities.ts` in FK order, then `npm --prefix apps/api run db:generate`.
3. Import the Nest module in `apps/api/src/app.module.ts`.
4. Annotate controller endpoints with Swagger decorators and run `docs:generate`; update `apps/docs/src/content/docs/api/overview.md` for semantics OpenAPI cannot express.
5. `npm --prefix apps/api run lint:arch && npm --prefix apps/api run typecheck && npm --prefix apps/api run test`.

## Adding a docs page

1. Add or edit Markdown/MDX under `apps/docs/src/content/docs/`.
2. Add sidebar entries in `apps/docs/astro.config.mjs`.
3. Run `npm --prefix apps/docs run typecheck && npm --prefix apps/docs run test && npm --prefix apps/docs run build`.
4. Update `apps/docs/public/openapi.json` only via `bun run docs:generate`, never by hand.

## Adding a frontend feature

1. Create `src/features/<feature>/` with `api.ts` and `hooks/`.
2. Add Zod schemas to `src/types/api.ts`.
3. Add route file(s) under `src/routes/` and run `bun run routes:generate`.

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`Glory42/ai-saas-generator`), using the `gh` CLI. See
`docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`,
`wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout — root `CONTEXT.md` + `apps/docs/src/content/docs/architecture/adr/`. See `docs/agents/domain.md`.
