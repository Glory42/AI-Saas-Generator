# Security Policy

## Supported versions

Security fixes are applied to the latest `master` branch. Self-hosted deployments should track the
latest `master` and redeploy after security fixes.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Report vulnerabilities privately using one of these channels:

1. **GitHub private vulnerability reporting** (preferred): open the repository's **Security** tab
   and choose **Report a vulnerability**.
2. **Email:** `me@gorkemkaryol.dev` with the subject line `Security: ai-saas-generator`.

Please include as much of the following as is available:

- A description of the vulnerability and its impact
- Steps to reproduce or a proof of concept
- Affected area (API, web app, auth/session handling, upload/storage, docs site) and version/commit
- Any relevant logs or screenshots, with secrets, cookies and credentials removed

You can expect an initial acknowledgement within a few days. Please allow time for a fix to be
prepared and deployed before publicly disclosing the issue. There is currently no bug bounty
program.

## In scope

- Authentication and session handling (cookie sessions, refresh-token rotation, lockout, password
  hashing)
- Authorization and tenant isolation between users, including admin actions
- Image upload processing, normalization, file serving and storage-provider integrations
- AI request handling, prompt/secret exposure and generation quota/cache enforcement
- API request handling: CORS/trusted-origin checks, validation, rate limits, error leakage
- The web app and documentation site (XSS, open redirects, leaked secrets, dependency issues)

## Out of scope

- Vulnerabilities requiring a compromised local machine, browser extension or user account
- Missing security headers on third-party hosting outside this repository's control
- Denial-of-service from unauthenticated traffic beyond the built-in rate limits, unless it is a
  specific implementation flaw
- Social engineering
- Reports based solely on automated scanner output without a reproducible impact

## Safe harbor

We will not pursue legal action against good-faith security research that follows this policy,
avoids privacy violations and service disruption, and gives us reasonable time to remediate before
public disclosure.
