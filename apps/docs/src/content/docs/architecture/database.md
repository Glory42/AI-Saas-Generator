---
title: Database
description: Drizzle ORM schema, relationships, migrations, indexes and row-level security.
---

The API talks to PostgreSQL 16 (Supabase in production) through Drizzle ORM and `pg` over the
Postgres wire protocol. No Supabase keys or PostgREST client are used. See
[ADR 0005](/architecture/adr/0005-drizzle-on-supabase-postgres/).

## Schema files

Entities live next to their modules and are exported in foreign-key order from
`apps/api/src/database/entities.ts` for Drizzle and drizzle-kit:

| Table | Entity | Notes |
| --- | --- | --- |
| `users` | `apps/api/src/modules/users/users.entity.ts` | UUID id, unique email, username, `password_hash`, `role` enum (`user`/`admin`), timestamps |
| `sessions` | `apps/api/src/modules/auth/auth.entity.ts` | Refresh token hash (unique), previous hash for rotation grace, user agent, IP, expiry, revoked/rotated timestamps |
| `login_attempts` | `apps/api/src/modules/auth/auth.entity.ts` | Email, IP, succeeded flag, created_at for lockout evaluation |
| `audit_logs` | `apps/api/src/modules/audit/audit.entity.ts` | Actor (set null on user delete), action, JSONB metadata, IP, created_at |
| `images` | `apps/api/src/modules/images/images.entity.ts` | Owner, storage key/URL, MIME type, dimensions, size, SHA-256 content hash, created_at |
| `generations` | `apps/api/src/modules/generations/generations.entity.ts` | Image, user, template id, model tier, status, strategy, result URL/storage key, estimated cost, cached flag, cache key, error message, timestamps |

## Relationships

- `users` 1—N `sessions` (cascade on user delete), `images`, `generations`, `audit_logs` (set null).
- `images` 1—N `generations` (cascade on image delete).
- `generations` references templates by id string; Templates live in code.
- Deleting a user cascades rows; the service collects storage keys first and deletes files best-effort.
- Deleting an image checks which result storage keys are still referenced by other generations
  (cache hits on other images) before deleting files.

## Indexes

Every column used in `WHERE`/`JOIN` is indexed in its entity:

- `images`: `(user_id, created_at)` for cursor pagination.
- `generations`: `(user_id, created_at)` for quota/usage, `image_id`, `(user_id, cache_key)` for
  cache lookup, `result_storage_key` for reference counts.
- `sessions`: `user_id`, `previous_refresh_token_hash`; refresh token hash is unique.
- `login_attempts`: `(email, created_at)`, `(ip_address, created_at)`.
- `audit_logs`: `created_at`, `actor_id`.

## Migrations

Migrations are generated into `apps/api/drizzle/` and tracked in `drizzle/meta`.

```bash
# after editing an *.entity.ts
npm --prefix apps/api run db:generate

# apply pending migrations to DATABASE_URL
npm --prefix apps/api run db:migrate
```

The Docker image runs the compiled migration runner before starting the server, so deploys apply
pending migrations idempotently. The local `docker compose` Postgres on port 5433 stands in for
Supabase; `docker/postgres/init.sql` creates the `aisg` and `aisg_test` databases.

## Row-level security

Migration `0001_enable_rls.sql` enables row-level security on every table in `public` with no
policies. The API connects as the table owner (`postgres`), which bypasses RLS, while the anon and
authenticated roles used by Supabase's PostgREST API see nothing. The integration test suite
asserts that every public table has RLS enabled; keep it that way when adding tables.

## Supabase connection notes

- Use the project's transaction pooler connection string (port `6543`) with `?sslmode=require`.
- node-postgres only uses unnamed prepared statements by default, which the transaction pooler
  requires.
- Keep `DATABASE_POOL_MAX` small (default `5`) because the pooler multiplexes connections and free
  plans cap clients.
- **Never run tests against Supabase.** Tests with `NODE_ENV=test` refuse any database host that is
  not localhost.
