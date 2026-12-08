# Phase 3 — Neon PostgreSQL setup

1. Create a PostgreSQL project in Neon.
2. Copy its connection string privately.
3. In the `server` directory, copy `.env.example` to `.env`.
4. Set `DATABASE_URL` to your Neon connection string.
5. Run the SQL in `server/sql/001_init.sql` using Neon SQL Editor.
6. Install API dependencies: `npm install --prefix server`.
7. Start the API: `npm run dev:api`.

Never commit `.env` or expose DATABASE_URL in frontend code.

The schema includes users, opportunities, courses, applications, course enrollments, events, event registrations and mentorship requests. Authentication and role authorization are the next phase; do not store plain-text passwords.
