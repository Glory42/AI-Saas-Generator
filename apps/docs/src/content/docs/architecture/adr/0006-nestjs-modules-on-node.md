---
title: "API architecture: NestJS modules on Node.js"
---


The API began life as Express 5 on Bun with hand-rolled static classes, and was then migrated to
NestJS on Node.js. The layer rules (routes → controller → service → repository) and Drizzle schema
were kept; the runtime and composition root changed.

Why migrate:

- **Runtime:** Bun-specific APIs (`Bun.password`, `Bun.file`, `Bun.write`, `bun:test`, `--watch`)
  were replaced with Node.js equivalents (`@node-rs/argon2`, `node:fs/promises`, Vitest, the Nest
  CLI). Production containers now run `node dist/main.js` on an official Node image.
- **Structure:** Each domain is a Nest module (`@Module`) with an injected controller, service,
  repositories and DTOs. Dependency injection replaces static class calls, guards replace
  hand-written middleware, and Nest's exception filter produces the existing `{ error }` envelope.
- **Shared infrastructure:** `DatabaseModule`, `StorageModule`, `AiModule` and `AuditModule` are
  global Nest modules. Repositories inject a typed Drizzle `DATABASE` token; providers are built
  from validated `@nestjs/config` values.
- **Compatibility:** Routes, status codes, cookies, validation schemas and Drizzle migrations are
  unchanged so the web app keeps working. `createApp()` still returns an Express-backed Nest app
  for integration tests.

## Consequences

- `apps/api` uses npm (`package-lock.json`) and Node.js. Root/web tooling can move to Node/npm
  without touching the API.
- Unit and integration tests run with Vitest; the integration suite bootstraps the real Nest
  module graph against the local Postgres test database.
- Swagger/OpenAPI can now be generated from Nest controller metadata (see the docs platform).
