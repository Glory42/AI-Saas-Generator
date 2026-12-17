---
title: Testing
description: Test suites, local Postgres integration tests and CI validation.
---

## API tests (`apps/api`)

### Unit tests

```bash
npm --prefix apps/api run test:unit
```

Vitest runs pure tests with no database or network: cookie/cursor parsing, cache key, quota policy,
lockout policy, upload normalization, strategy chain/local preview and template constants (39 tests
at time of writing). Files live in `apps/api/tests/unit`.

### Integration tests

```bash
docker compose up -d postgres          # local Postgres on :5433 with aisg_test
npm --prefix apps/api run test:integration
```

The suite starts the real Nest app (`createApp()`) on an ephemeral port and exercises HTTP
behaviour end to end against the local `aisg_test` database using `fetch` (cookies, multipart
uploads, generation/cache/quota, auth lockout/rotation, admin flows, security headers/CORS/body
errors and RLS checks). There is no module mocking; AI and storage run in local mode.

Safety guarantees:

- `tests/integration/setup/env.ts` sets `NODE_ENV=test`, ignores `.env`, points `DATABASE_URL` at
  the local test database, and configures a temporary storage directory and high rate limits.
- Both the env schema (`DatabaseService`) and test setup refuse any non-localhost host with
  `NODE_ENV=test`, so tests can never truncate the production Supabase database.
- `tests/integration/setup/global-setup.ts` applies migrations once before workers start; each test
  file truncates tables in `beforeEach`. Integration test files run sequentially
  (`fileParallelism: false`) because they share one database.

Unit and integration tests use Vitest configured with `unplugin-swc` so Nest decorator metadata is
emitted during test transforms.

## Web tests (`apps/web`)

```bash
cd apps/web && bun run test
```

Vitest + Testing Library cover the API client, auth forms, upload validation/dropzone, redirect
safety, formatters, API schemas and gallery result helpers.

## Docs tests (`apps/docs`)

```bash
npm --prefix apps/docs run test        # node:test validates openapi.json structure and $refs
npm --prefix apps/docs run typecheck   # astro check
npm --prefix apps/docs run build       # static build validation
```

`tests/openapi.test.mjs` verifies the OpenAPI version, required endpoints, that every operation has
a summary and responses, and that every `$ref` resolves to a defined component schema.

## Full check

```bash
bun run typecheck
bun run lint
bun run test
bun run test:integration
bun run build
```

CI runs these checks across the API, web and docs jobs, with a Postgres service container for the
API integration tests. Keep `apps/docs/public/openapi.json` in sync with the backend: CI
regenerates it and fails if the checked-in spec differs.
