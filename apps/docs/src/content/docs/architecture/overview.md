---
title: System Architecture
description: How the browser app, NestJS API, Drizzle database layer, AI pipeline and storage fit together.
---

AI SaaS Generator is a small monorepo with three independently runnable apps: a React SPA, a
NestJS API and an Astro documentation site.

```text
Browser ─▶ React SPA (TanStack Router + TanStack Query)
             │  fetch, credentials: include
             ▼
NestJS on Node.js (Express adapter, port 5000)
  helmet · CORS allow-list · trusted-origin · pino-http · rate limits
             │
  AuthGuard / OptionalAuthGuard / AdminGuard (JWT cookie, transparent refresh)
             │
  controller ─▶ service ─▶ repository ─▶ Drizzle ─▶ PostgreSQL (Supabase in prod)
                    │
                    ├─▶ modules/ai        gemini-image ▸ hybrid ▸ local-preview
                    └─▶ modules/storage   cloudinary ▸ local disk
```

## Monorepo structure

| Path | Purpose |
| --- | --- |
| `apps/api` | NestJS 12 API on Node.js, Drizzle schema/migrations, AI strategies, storage providers |
| `apps/web` | React 19 + Vite SPA using TanStack Router and TanStack Query |
| `apps/docs` | Astro + Starlight documentation site with an embedded Scalar API reference |
| `docs/agents` | Internal issue-tracker/triage/domain notes for repository agents |
| `CONTEXT.md` | Glossary of domain terms (Image, Generation, Template, Strategy, Cache hit, Quota…) |
| `docker-compose.yml` | Local PostgreSQL 16 on port 5433 standing in for Supabase |

The API and docs apps use npm (`package-lock.json`); root/web tooling uses Bun (`bun.lock`).

## Request flow

1. The browser calls the API with cookie credentials. In development Vite proxies `/api` to port
   5000; in production `VITE_API_BASE_URL` points at the API origin.
2. Middleware in `apps/api/src/app.ts` applies security headers, CORS, request-id logging, rate
   limits, the trusted-origin check on mutations and a 100 KB JSON body limit.
3. The relevant Nest guard authenticates the session. An expired access token is transparently
   rotated when a valid refresh cookie is present, and the rotated cookies are set on the response.
4. The controller validates params/query/body with `ZodValidationPipe` DTO schemas and calls an
   injectable service. Services enforce ownership, quota, cache and business rules and throw
   `AppError` subclasses on failure.
5. Repositories run Drizzle queries through the shared `DATABASE` token. The global
   `AppExceptionFilter` (plus Express fallbacks for body-parser errors) converts failures into the
   standard `{ error: { message, code, details? } }` envelope.

## Domain model

- A **User** has many **Sessions**, **Images** and **Generations**.
- An **Image** has many **Generations**; deleting an Image deletes its Generations and any stored
  result file no other Generation still points at.
- A **Generation** references one **Template** by id and records the **Strategy** that produced it.
- A **Cache hit** is a Generation whose result file belongs to an earlier Generation by the same
  user (content hash + template id + prompt version + model tier). See ADR 0003.
- **Templates** live in code (`apps/api/src/modules/templates/constants/templates.constants.ts`),
  not the database; their system prompts never leave the server.

The canonical vocabulary lives in [`CONTEXT.md`](https://github.com/Glory42/ai-saas-generator/blob/master/CONTEXT.md).

## Important technical decisions

Architecture Decision Records live under [Decision Records](/architecture/adr/0001-cookie-sessions-over-local-storage-tokens/):

- [0001 — Cookie sessions over localStorage tokens](/architecture/adr/0001-cookie-sessions-over-local-storage-tokens/)
- [0002 — Images and Generations are separate records](/architecture/adr/0002-images-and-generations-are-separate-records/)
- [0003 — The generation cache is per user](/architecture/adr/0003-generation-cache-is-per-user/)
- [0004 — Pluggable AI and storage with local fallbacks](/architecture/adr/0004-pluggable-ai-and-storage-with-local-fallbacks/)
- [0005 — Drizzle on Supabase Postgres](/architecture/adr/0005-drizzle-on-supabase-postgres/)
- [0006 — NestJS modules on Node.js](/architecture/adr/0006-nestjs-modules-on-node/)
