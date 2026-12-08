# Youth Connect — Neon connection and visual asset setup

## Neon database

A dedicated Neon project was created for Youth Connect:
- Project: Youth Connect
- Project ID: `dark-river-32855801`
- Region: `aws-us-east-1`
- PostgreSQL: 17
- Database: `neondb`
- Default branch: `main`

Migrations `001_init.sql` through `006_profiles.sql` were applied to this project. The resulting public schema was checked and contains the expected nine application tables: users, opportunities, applications, courses, course_enrollments, events, event_registrations, mentorship_requests and notifications.

### Local connection
1. Copy `server/.env.example` to `server/.env`.
2. In Neon Console, open the Youth Connect project and select **Connect**.
3. Copy the connection string for database `neondb`; prefer the pooled connection option for a serverless deployment.
4. Put it in `DATABASE_URL` in the local `server/.env` file. Do not commit this file.
5. Set a random `JWT_SECRET` with at least 32 characters.
6. Run `npm --prefix server run db:check`.
7. Run `npm --prefix server run db:migrate` if the app's migration tracking table has not yet been initialized. The migration runner tracks each SQL file in `schema_migrations` and skips already recorded files.

### Production connection
The Neon project exists and its schema is ready. The running API still needs the private `DATABASE_URL` configured in its hosting provider. Also set `JWT_SECRET`, `CLIENT_URL` and `NODE_ENV=production` there. Never paste the connection string into frontend variables or commit it to GitHub.

The repository currently has no Vercel project linked to it. Choose the hosting provider for the Express API before setting production environment variables and routing the frontend's `/api` requests.

## Genuine visual assets
- UI controls use Lucide React, a real SVG icon library.
- The hero uses a real Unsplash-hosted photograph (not AI-generated).
- Decorative star glyphs were replaced with Lucide Bookmark and Sparkles icons.
- Keep future visual assets as genuine photographs from reputable stock libraries or original user-provided photography; do not use AI-generated image placeholders.
