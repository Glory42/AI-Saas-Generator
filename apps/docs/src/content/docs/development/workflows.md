---
title: Development Workflows
description: Commands and repeatable steps for working across the API, web app and docs.
---

## Commands

### Root (`/`)

```bash
npm run install:all          # root npm install + npm ci in apps/api, apps/web and apps/docs
npm run dev                  # API (:5000) + web (:5173)
npm run dev:docs             # Astro docs site (:4321)
npm run typecheck            # API + web + docs
npm run lint                 # API ESLint + architecture check + web ESLint
npm run test                 # API unit + web + docs OpenAPI tests
npm run test:integration     # API HTTP tests against local Postgres
npm run build                # API + web + docs production builds
npm run docs:generate        # regenerate apps/docs/public/openapi.json from NestJS
```

### API (`apps/api`, Node.js + npm)

| Script | What it does |
| --- | --- |
| `npm run dev` | Nest watch mode (`nest start --watch`) on port 5000 |
| `npm run build` / `npm run start` | Compile to `dist/` / run `node dist/main.js` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, including the 300-line file limit |
| `npm run lint:arch` | Layer-boundary check (`scripts/architecture-check.ts`) |
| `npm run test:unit` | Pure unit tests with Vitest, no database |
| `npm run test:integration` | HTTP tests against `TEST_DATABASE_URL` (Vitest, isolated files) |
| `npm run db:generate` | Generate a migration after editing an `*.entity.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run docs:generate` | Build + write the OpenAPI JSON to `apps/docs/public/openapi.json` |

### Web (`apps/web`, Vite + npm)

```bash
cd apps/web
npm run dev                 # Vite on :5173, proxies /api to :5000
npm run typecheck           # tsr generate + tsc -b
npm run lint                # ESLint
npm run test                # Vitest
npm run build               # tsr generate + tsc -b + vite build
npm run routes:generate     # regenerate the TanStack Router tree after route changes
```

### Docs (`apps/docs`, Astro + npm)

```bash
cd apps/docs
npm run dev                 # Astro dev server on :4321
npm run build               # static build to dist/ (includes public/openapi.json)
npm run preview             # preview the production build
npm run typecheck           # astro check
npm run test                # validates public/openapi.json structure and refs
```

## Adding a backend module

1. Create `apps/api/src/modules/<module>/` with `<module>.module.ts`, controller, service,
   repositories, DTOs and pure policies/helpers.
2. If it has tables, add `<module>.entity.ts` and export it from
   `apps/api/src/database/entities.ts` in foreign-key order, then run
   `npm --prefix apps/api run db:generate`.
3. Import the Nest module in `apps/api/src/app.module.ts`.
4. Annotate controller endpoints with Swagger decorators and update Zod schemas; run
   `npm --prefix apps/api run docs:generate` so the docs spec stays in sync.
5. Update or add tests, then run `npm --prefix apps/api run lint:arch`,
   `typecheck`, `test:unit` and `test:integration`.
6. Document cross-cutting decisions in an ADR under
   `apps/docs/src/content/docs/architecture/adr/`.

## Adding a frontend feature

1. Create `apps/web/src/features/<feature>/` with `api.ts` and `hooks/`.
2. Add Zod schemas to `apps/web/src/types/api.ts` when the API contract changes.
3. Add route file(s) under `apps/web/src/routes/` and run `npm run routes:generate` in `apps/web`.
4. Add or update Vitest tests under `apps/web/tests/`.
5. If the feature changes the API contract, regenerate the OpenAPI spec as above.

## Changing documentation

Write or edit MDX/Markdown under `apps/docs/src/content/docs/`. Sidebar entries are configured in
`apps/docs/astro.config.mjs`. The docs site is the single source of truth for guides, architecture,
ADRs and API reference; keep root files (`README.md`, `CONTRIBUTING.md`, etc.) concise and link
here rather than duplicating content.

## API contract changes

1. Update DTOs, response schemas (`apps/api/src/openapi/openapi.schemas.ts`) and controller
   Swagger decorators.
2. Run `npm --prefix apps/api run docs:generate` to regenerate `apps/docs/public/openapi.json`.
3. Update `apps/docs/src/content/docs/api/overview.md` only for semantics that cannot be expressed
   in OpenAPI (auth behaviour, error code meanings, quota rules).
4. Run `npm --prefix apps/docs run test` and `npm --prefix apps/docs run build`.
5. Keep the frontend Zod schemas and API calls compatible.
