# Phase 4 — Authentication setup

## Included
- Email/password registration and login API.
- Passwords hashed with bcryptjs (12 salt rounds); plain-text passwords are never stored.
- JWT access token (7-day expiry).
- Authenticated `GET /api/v1/auth/me` endpoint.
- Reusable `authenticate` and `authorizeRoles` middleware.
- Zod request validation and dedicated authentication rate limit.
- Bilingual sign-in/sign-up dialog in the React landing page.
- Public registration always creates the `youth` role. Mentor, organization and admin privileges must be assigned through a trusted approval/admin process.

## Environment
Copy `server/.env.example` to `server/.env` and set:
- `DATABASE_URL`: Neon PostgreSQL connection string.
- `JWT_SECRET`: a unique random secret of at least 32 characters.
- `CLIENT_URL`: frontend origin.

Never commit `.env` or share its secrets in chat.

## Install and migrate
From the repository root:
```bash
npm install
npm --prefix server install
```
Run the SQL migrations against the Neon database in order:
1. `server/sql/001_init.sql`
2. `server/sql/002_auth_security.sql`

Then start the app:
```bash
npm run dev
```

## API
- `POST /api/v1/auth/register` — fullName, email, password (minimum 10 characters), optional phone, preferredLanguage.
- `POST /api/v1/auth/login` — email and password.
- `GET /api/v1/auth/me` — requires `Authorization: Bearer <token>`.
- `POST /api/v1/auth/forgot-password` — intentionally returns 501 until a verified email provider and secure reset-token flow are configured.

## Important status
This phase has been committed to GitHub, but it has not yet been run against a live Neon database or tested in a browser. Email verification, password reset email delivery, refresh-token/session revocation, and role-approval screens are not included yet. Do not use this as a production authentication deployment until those checks and controls are completed.
