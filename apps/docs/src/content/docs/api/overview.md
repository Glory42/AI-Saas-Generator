---
title: API Overview
description: Base path, cookie auth, error envelope, pagination and rules that complement the generated OpenAPI spec.
---

The API is a NestJS service whose HTTP contract is described by the generated OpenAPI 3.0 document.
Use the [Interactive API Reference](/api/reference/) to explore every endpoint and schema, or fetch
the raw specification:

- Live: `GET {PUBLIC_API_URL}/api/openapi.json`
- Checked into the docs app: [`/openapi.json`](/openapi.json)

This page covers cross-cutting behaviour that cannot be fully expressed in OpenAPI.

## Base path and content types

- Base path: `/api`. JSON bodies unless noted; uploads use `multipart/form-data` with field `image`.
- Browsers must send requests with credentials (`credentials: "include"`).
- Every request gets an `x-request-id` response header (or echoes a supplied one up to 128 chars),
  matching the structured server log line.

## Cookie sessions

Sessions use two `httpOnly` cookies:

- `aisg_access`: short-lived HS256 JWT (default 15 minutes) carrying the user id (`sub`) and session
  id (`sid`).
- `aisg_refresh`: opaque 32-byte refresh token, rotated on every refresh. Only its SHA-256 hash is
  stored in `sessions`.

Any authenticated endpoint transparently refreshes an expired/missing access cookie when a valid
refresh cookie is present. A just-rotated refresh token keeps authenticating requests for 20
seconds so parallel in-flight requests don't sign the user out; explicit `POST /api/auth/refresh`
is strict. Cookies are `SameSite=Lax` in development and `SameSite=None; Secure` in production.

Mutation requests carrying an `Origin` header must match `CORS_ORIGIN` (comma-separated allow-list),
otherwise the API returns `403 CORS_NOT_ALLOWED`. CORS reflects only trusted origins.

## Error envelope

Every non-2xx response uses the same JSON shape:

```json
{ "error": { "message": "Human readable", "code": "VALIDATION_ERROR", "details": {} } }
```

`details` is present for validation errors (Zod's flattened errors) and the two 429 families:
`ACCOUNT_LOCKED → { retryAfterSeconds }`, `QUOTA_EXCEEDED → { limit, resetsAt }`.

| Code | Status | Meaning |
| --- | --- | --- |
| `BAD_REQUEST` | 400 | Request is well-formed but not acceptable |
| `VALIDATION_ERROR` | 400 | Body, params or query failed Zod schema validation (including unknown keys) |
| `MALFORMED_BODY` | 400 | Body is not valid JSON |
| `UNSUPPORTED_MEDIA` | 415 | Upload is not a JPEG, PNG or WebP image |
| `UNAUTHORIZED` | 401 | Missing, expired or revoked session |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password (never says which) |
| `FORBIDDEN` | 403 | Authenticated but not allowed |
| `CORS_NOT_ALLOWED` | 403 | Mutation from an untrusted `Origin` |
| `NOT_FOUND` | 404 | Resource does not exist or is not yours |
| `CONFLICT` | 409 | Unique constraint (email already taken) |
| `PAYLOAD_TOO_LARGE` | 413 | Body or upload over the limit |
| `ACCOUNT_LOCKED` | 429 | Too many failed logins for this email/IP |
| `QUOTA_EXCEEDED` | 429 | Daily generation quota used up |
| `TOO_MANY_REQUESTS` | 429 | IP rate limit |
| `GENERATION_FAILED` | 502 | Every generation strategy failed |
| `SERVICE_UNAVAILABLE` | 503 | A dependency (DB, AI provider) is down |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected; details are logged, never returned |

## Pagination

Growing collections (images, audit logs) use keyset pagination:
`?limit=20&cursor=<opaque> → { items: [...], nextCursor: string | null }`. `limit` defaults to 20
and is capped at 50 server-side. Malformed cursors are treated as the first page. The admin user
table uses page-based pagination (`?page=1&pageSize=20&search=`), returning a `total`.

## Authentication and security rules

- `POST /api/auth/register`: unique email, username 3–32 chars of `[a-zA-Z0-9_.-]`, password 8–128
  chars; emails are trimmed and lower-cased; signs the user in with cookies.
- `POST /api/auth/login`: five consecutive failures for one email within 15 minutes lock that email
  for 15 minutes (`429 ACCOUNT_LOCKED`); twenty failures from one IP within an hour lock the IP.
  Wrong password and unknown email return the same `401 INVALID_CREDENTIALS`.
- `POST /api/auth/logout-all` revokes every session for the user. Changing the password revokes all
  other sessions but keeps the current one.
- `PATCH /api/users/me` rejects unknown keys such as `role`; `DELETE /api/users/me` requires the
  current password and returns `204`.
- Deleting or changing the role of your own admin account is rejected with `400`; admins can
  manage other users via `/api/admin/users`.

## Upload, generation and quota rules

- Uploads accept JPEG, PNG or WebP detected from bytes (not filename/MIME), at most 10 MB and
  8000 px per side (`413`/`415` otherwise). The API auto-rotates from EXIF, strips metadata
  (including GPS) and re-encodes as WebP.
- `POST /api/images/:id/generations` with `{ templateId }`:
  - Non-admin users get `GENERATION_DAILY_LIMIT` generations per rolling 24 hours (default 20).
    Failed attempts don't count; completed generations and cache hits do. Over the limit returns
    `429 QUOTA_EXCEEDED` with `{ limit, resetsAt }`.
  - A repeat of the same normalized image content + template + tier for the same user is served
    from cache: `cached: true`, `costUsd: 0`, pointing at the earlier result file.
  - If every strategy fails, the generation row is kept with `status: "failed"` and the request
    returns `502 GENERATION_FAILED`.
- Templates live in code; `GET /api/templates` never exposes system prompts.
- Deleting an image removes result files only if no other generation still points at them.

## Endpoint groups

| Area | Path prefix | Auth |
| --- | --- | --- |
| Health | `/api/health`, `/api/health/ready` | Public |
| Auth | `/api/auth/*` | Public except `logout-all` (access cookie) |
| Users | `/api/users/me*` | Access cookie |
| Templates | `/api/templates*` | Public, `Cache-Control: public, max-age=300` |
| Images | `/api/images*` | Access cookie |
| Generations | `/api/images/:id/generations` | Access cookie |
| Admin | `/api/admin/*` | Access cookie + admin role |
| Files | `/api/files/*` | Public (local storage only) |
| OpenAPI | `/api/openapi.json` | Public |
| Robots | `/robots.txt` | Public |

Open the [Interactive API Reference](/api/reference/) for full request/response schemas and
parameters generated from the NestJS backend.
