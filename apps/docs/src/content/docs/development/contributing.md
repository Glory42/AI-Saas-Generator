---
title: Contributing
description: How to report bugs, propose features, set up the repo and submit pull requests.
---

Thanks for taking the time to contribute. This guide covers the workflow; for architecture read
[System Architecture](/architecture/overview/), for the HTTP contract read the
[API Reference](/api/reference/), and for domain terms read
[`CONTEXT.md`](https://github.com/Glory42/ai-saas-generator/blob/master/CONTEXT.md).

## Report bugs and request features

- Open an issue using the GitHub issue forms (bug report or feature request).
- For a bug, include steps to reproduce, expected vs. actual behaviour, your environment, and the
  `x-request-id` response header if an API call failed — it matches the server log line.
- Do not include secrets, cookies or production connection strings in issues, logs or screenshots.

## Setup

```bash
npm run install:all
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env     # set JWT_ACCESS_SECRET
cp apps/web/.env.example apps/web/.env
npm --prefix apps/api run db:migrate
npm run dev                                # API :5000 + web :5173
npm --prefix apps/docs run dev             # docs :4321
```

No third-party accounts are needed: without keys the API uses `local-preview` and local disk
storage.

## Pull request workflow

1. Pick or open a GitHub issue.
2. Branch from `master`: `feat/<short-name>`, `fix/<short-name>` or `refactor/<short-name>`.
3. Commit with Conventional Commits (`feat(api): …`, `fix(web): …`, `docs: …`).
4. Run the checks relevant to your change:

   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run test:integration       # requires local Postgres
   npm --prefix apps/api run docs:generate   # when the API contract changed
   npm run build
   ```

5. Fill in the pull request template, link the issue and include screenshots or recordings for UI
   changes.

## Guidelines

- Keep API changes backwards compatible for the web app and update DTOs, OpenAPI schemas/spec and
  docs together.
- Follow the layer rules and NestJS conventions in `apps/api`; keep files under the configured line
  limits; no `any`, `@ts-ignore` or non-null assertions on external data.
- Add tests for bug fixes and new behaviour. Integration tests must only run against localhost.
- Update or add an ADR for decisions a future contributor might question.
- Update docs in `apps/docs/src/content/docs` rather than duplicating content in root files.
- Be respectful; all participation is covered by the
  [Code of Conduct](https://github.com/Glory42/ai-saas-generator/blob/master/CODE_OF_CONDUCT.md).

## Security

Please do not report security vulnerabilities in public issues. Follow
[`SECURITY.md`](https://github.com/Glory42/ai-saas-generator/blob/master/SECURITY.md).

## Contact

Questions? Reach the maintainer at `me@gorkemkaryol.dev`.
