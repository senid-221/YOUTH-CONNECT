# Phase 9 — Testing & Code Quality

## What changed

- Added Node.js built-in test runner coverage for the API health endpoint, public opportunities fallback, protected notification access, and unknown routes.
- Added a `test` script to the Express server package.
- Added GitHub Actions CI for pushes and pull requests targeting `main`.
- CI installs frontend and backend dependencies, runs backend tests, and builds the Vite frontend.

## Run locally

From the repository root:

```bash
npm install
npm install --prefix server
npm --prefix server test
npm run build
```

The API tests do not require a Neon database or production secrets. The health test accepts the database states `connected`, `not_configured`, and `unavailable`; it verifies the API itself remains responsive.

## Current coverage limits

These are smoke/integration checks for the HTTP layer. They do not replace end-to-end tests against Neon, browser tests, authentication registration/login tests, role authorization tests with seeded users, or full application workflow tests. Run migrations `001` through `005` in Neon before staging/production verification.

## CI status

The workflow runs automatically after the commit reaches GitHub. A green result must be confirmed in the repository's Actions tab; adding the workflow does not itself prove the tests or build passed.
