# Contributing to AI SaaS Generator

Thanks for taking the time to contribute. Full guides live in the documentation app
(`apps/docs/src/content/docs`) — see [Development workflows](apps/docs/src/content/docs/development/workflows.md)
and [Conventions](apps/docs/src/content/docs/development/conventions.md). This file covers the
practical essentials.

## Setup

Prerequisites: Node.js 24+, npm and Docker.

```bash
npm run install:all
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env        # set JWT_ACCESS_SECRET (openssl rand -base64 48)
cp apps/web/.env.example apps/web/.env
npm --prefix apps/api run db:migrate

npm run dev                                    # API :5000 + web :5173
npm run dev:docs                               # docs site :4321
```

No third-party accounts are needed: without keys the API uses the deterministic `local-preview`
strategy and local disk storage. Integration tests only run against local Postgres (`NODE_ENV=test`
refuses any non-localhost host); never point tests or local dev at the production Supabase
database.

## Repository layout

- `apps/api` — NestJS API on Node.js (controllers, services, repositories, Drizzle schema + migrations)
- `apps/web` — React 19 + Vite SPA (TanStack Router/Query, Tailwind CSS v4)
- `apps/docs` — Astro + Starlight documentation site with the generated OpenAPI reference
- `docs/agents` — issue-tracker/triage/domain notes for repository agents
- `CONTEXT.md` — domain glossary (Image, Generation, Template, Strategy, Cache hit, Quota…)

## Branching and pull requests

1. Pick or open a GitHub issue; choose the bug report or feature request template.
2. Branch from `master`: `feat/<short-name>`, `fix/<short-name>` or `refactor/<short-name>`.
3. Commit using [Conventional Commits](https://www.conventionalcommits.org):
   `feat(api): …`, `fix(web): …`, `docs(adr): …`. Pull request titles must follow the same format.
4. Run the checks below and fill in the pull request template. Link the issue and include
   screenshots or recordings for UI changes.

## Checks

```bash
npm run typecheck          # API + web + docs
npm run lint               # API ESLint + architecture boundaries + web ESLint
npm run test               # API unit + web + docs OpenAPI tests
npm run test:integration   # API HTTP tests against local Postgres
npm run docs:generate      # regenerate apps/docs/public/openapi.json when the API contract changed
npm run build              # API + web + docs production builds
```

The pre-commit hook runs `lint-staged` for changed app files. CI runs all of the above on every pull
request, checks the Docker image builds and verifies the checked-in OpenAPI spec is current.

## Code style and architecture

- Strict TypeScript and Zod validation; no `any`, `@ts-ignore` or non-null assertions on external
  data. Parse env, request input and API responses with Zod.
- **API:** follow NestJS conventions — modules, controllers, constructor-injected services and
  repositories; guards for auth; `AppError` subclasses mapped by the global exception filter.
  `npm --prefix apps/api run lint:arch` enforces the layer boundaries. Edit `*.entity.ts` files and
  run `npm --prefix apps/api run db:generate` for schema changes; keep RLS enabled on new tables.
- **Web:** feature folders with `api.ts`, `hooks/`, `components/` and `pages/`; `apiRequest()`
  only; parse responses with schemas from `src/types/api.ts`; design tokens instead of hardcoded
  colours.
- **Docs:** put guides, ADRs and API semantics in `apps/docs/src/content/docs`; never hand-edit
  `apps/docs/public/openapi.json` (regenerate it from the API). Root files should stay concise and
  link to the docs site rather than duplicating it.
- Max 300 lines per backend file, 330 per frontend file (ESLint `max-lines`). One comment line max
  per comment; explain *why*, not *what*. Paginate new list endpoints; index new `WHERE`/`JOIN`
  columns; use `Promise.all` for independent awaits.
- Add tests for new behaviour and bug fixes. Integration tests run sequentially because they share
  the `aisg_test` database.

## Reporting bugs and requesting features

Open an issue with the appropriate template. For API bugs include the `x-request-id` response
header and matching server log line. Redact secrets, cookies and credentials from logs and
screenshots. Do not report security vulnerabilities in public issues — follow
[`SECURITY.md`](SECURITY.md) instead.

## Community

All participation is governed by [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Questions? Reach the
maintainer at `me@gorkemkaryol.dev`.
