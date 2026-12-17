---
title: Backend
description: NestJS modules, dependency injection, guards, validation, AI pipeline and storage.
---

The API lives in `apps/api` and runs on Node.js 24+ using NestJS 12 on the Express adapter.
Drizzle ORM remains the database layer. See [ADR 0006](/architecture/adr/0006-nestjs-modules-on-node/)
for why the migration happened.

## Layout

```text
src/
  main.ts                     # Nest bootstrap + graceful shutdown
  app.ts                      # Express middleware, global filter, 404/error fallbacks
  app.module.ts               # Root module: ConfigModule + global/feature modules
  app.controller.ts           # robots.txt
  commons/
    errors/                   # AppError hierarchy + shared error envelope formatting
    filters/                  # AppExceptionFilter
    guards/                   # AuthGuard, OptionalAuthGuard, AdminGuard
    helpers/                  # cookie/cursor parsing
    http/                     # request context, rate limiters, trusted-origin middleware
    pipes/                    # ZodValidationPipe
    validation/               # shared DTO schemas + parseInput
    utils/logger.ts           # pino logger with redaction
  config/
    env.ts                    # Zod env schema + provider resolution
    origins.ts                # CORS/Origin allow-list parsing
  database/
    database.module.ts        # Global Nest module providing DatabaseService + DATABASE token
    database.service.ts       # pg Pool + Drizzle client, readiness query, shutdown hook
    entities.ts               # Schema barrel for Drizzle/drizzle-kit
    migrate.ts                # Migration runner (used by CLI, tests and Docker start)
  openapi/
    openapi.ts                # DocumentBuilder config + createDocument helper
    openapi.schemas.ts        # Zod response schemas converted to OpenAPI components
    openapi.controller.ts     # GET /api/openapi.json
    generate.ts               # Offline spec generator used by `npm run docs:generate`
  modules/
    ai/                       # AiService, strategy chain + gemini-image/hybrid/local-preview
    audit/                    # AuditService (fire-and-forget record + paginated listing)
    auth/                     # AuthModule, guards' dependencies, sessions, tokens, passwords
    users/                    # UsersModule, repositories, profile/password/account/stats
    images/                   # Upload normalization, CRUD, files cleanup, files controller lives in storage
    generations/              # Generation creation, cache, quota, rendering
    templates/                # Code-defined template catalog + public endpoints
    admin/                    # Admin stats, user management, audit logs
    storage/                  # Global StorageModule + Cloudinary/local disk providers + files
    health/                   # Liveness and readiness endpoints
```

## NestJS conventions

- **Dependency injection everywhere.** Controllers, services and repositories are `@Injectable()`
  classes with constructor injection; there are no static service/repository classes.
- **Global modules** provide cross-cutting infrastructure: `DatabaseModule` (`DATABASE` token),
  `StorageModule` (`STORAGE` token), `AiModule` (`AiService`), `AuditModule` (`AuditService`).
  `ConfigModule.forRoot({ isGlobal: true })` exposes validated config through `ConfigService`.
- **Guards:** `AuthGuard` resolves the access cookie (or rotates the refresh token) and attaches
  `req.user` / `req.session`; `OptionalAuthGuard` does the same without failing; `AdminGuard` checks
  `role === "admin"` after authentication. Ownership checks (e.g. `ImagesService.getOwned`) live
  in services, not guards.
- **Validation:** controllers decorate parameters with `new ZodValidationPipe(Schema)` and typed DTO
  inputs. `parseInput` throws `ValidationError` with Zod's flattened issues. `strictObject`
  schemas reject unknown keys (for example `role` on `PATCH /api/users/me`).
- **Errors:** services throw `AppError` subclasses from `commons/errors/app-error.ts`. The global
  filter and Express fallback produce the standard envelope:
  `{ "error": { "message": "...", "code": "...", "details": ... } }`. Body-parser/Multer errors
  and Nest `HttpException` 404s map onto the same envelope. Unknown errors are logged with pino and
  returned as a bare 500.
- **Layering** is enforced by `npm run lint:arch`: controllers cannot import repositories or the
  database; repositories cannot import services/controllers; services cannot import controllers;
  DTOs, policies and helpers cannot import services/repositories/controllers.

## Auth flow

- Two `httpOnly` cookies: a short-lived HS256 JWT access token (`jose`) carrying `sub` (user id)
  and `sid` (session id), and an opaque 32-byte refresh token stored only as a SHA-256 hash in
  `sessions`.
- Refresh tokens rotate atomically on every exchange. A just-rotated token keeps working for 20
  seconds so parallel requests after an access-token expiry don't log the user out; the old token
  stops working afterwards. Explicit `POST /api/auth/refresh` is strict.
- The role is read from the database on every authenticated request, so demotions apply
  immediately.
- Five consecutive failed logins for an email within 15 minutes lock that email for 15 minutes;
  twenty failures from one IP within an hour lock the IP. Unknown email and wrong password return
  the same `401 INVALID_CREDENTIALS` (with a timing-equalizing argon2 verify for unknown emails).
- Passwords use argon2id via `@node-rs/argon2`; login failures are recorded in `login_attempts`.
- Mutations from an untrusted `Origin` return `403 CORS_NOT_ALLOWED`.

## Generation pipeline

1. `GenerationsService.create` loads the image (`ImagesService.getOwned`) and resolves the
   Template (`TemplatesService.getForGeneration`).
2. Quota is checked over a rolling 24-hour window (`policies/quota.policy.ts`) from non-failed
   generations; admins are unlimited.
3. A cache key is computed from SHA-256 of
   `contentHash:templateId:v{promptVersion}:modelTier`. A completed Generation for the same user
   and key is reused: a new row is inserted with `cached: true`, `costUsd: 0` and the earlier
   result's storage key/URL. Cache hits count against quota.
4. On a miss, a `pending` Generation row is inserted before calling the AI chain. The original
   image is read from storage, resized/JPEG-encoded, and `AiService.run` tries strategies in order:
   - `gemini-image`: direct image-to-image call to the tier's Gemini image model; cost recorded as
     an estimate per tier (`flash` $0.039, `pro` $0.134).
   - `hybrid`: Gemini writes a detailed text-to-image prompt, Pollinations renders it ($0.002
     estimated); disabled with `HYBRID_RENDERER=none`.
   - `local-preview`: deterministic `sharp` filter per template id when no API key is configured
     ($0).
5. The successful buffer is re-encoded with `sharp` to WebP (also proving the provider returned an
   image), stored under `generations/<userId>/<uuid>.webp`, and the Generation is marked
   `completed`. If every strategy fails, the row is marked `failed` with a safe message and the
   request returns `502 GENERATION_FAILED`.

## Storage

`StorageModule` builds a `StorageProvider` from config: `CloudinaryStorage` or
`LocalDiskStorage`. Keys are always `uploads/<userId>/<uuid>.webp` and
`generations/<userId>/<uuid>.<ext>`; no PII appears in keys. The local provider only accepts keys
matching the strict pattern and resolves paths under its root, and `FilesController` serves them
from `/api/files/*` with immutable caching. Deleting an Image removes result files only when no
other Generation still references the same storage key.

## Audit and stats

`AuditService.record` inserts asynchronously and logs failures without affecting the request.
Actions use dotted names (`auth.login`, `auth.login_failed`, `image.uploaded`, `image.generated`,
`image.generation_failed`, `admin.user.role_changed`, …). User and admin stats are SQL aggregates
over `images` and `generations`; there are no counters to keep in sync.

## OpenAPI

Controllers are annotated with `@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiBody` and
`ApiErrorResponses`. Response component schemas are defined with Zod (`openapi.schemas.ts`) and
converted with Zod 4's `z.toJSONSchema(..., { target: "openapi-3.0" })`; request schemas use the
input mode. `createApp()` builds the document with `SwaggerModule.createDocument`, merges the
component schemas and serves it at `GET /api/openapi.json`. `npm run docs:generate` builds the app
offline and writes `apps/docs/public/openapi.json` for the docs site.
