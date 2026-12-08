# Youth Connect 🇷🇼

A bilingual (Kinyarwanda / English), mobile-first youth opportunities and community platform for Rwanda.

## Product direction
- Jobs, internships, scholarships, grants, training and volunteering opportunities
- Courses, youth events, applications and mentorship
- Youth, mentor, organization and administrator workspaces
- Kinyarwanda and English
- Responsive layout with the approved deep-blue, white and yellow visual identity

## Stack
- Frontend: React + Vite
- Icons: Lucide React (real vector icon library; no AI-generated icon artwork)
- API: Express.js
- Database: PostgreSQL on Neon

## Run locally
1. Install Node.js 20 or newer.
2. Install frontend dependencies: `npm install`.
3. Install API dependencies: `npm install --prefix server`.
4. Copy `server/.env.example` to `server/.env`.
5. Put your Neon connection string in `DATABASE_URL` and create a private `JWT_SECRET` with at least 32 characters.
6. Apply the SQL migrations: `npm --prefix server run db:migrate`.
7. Check the connection: `npm --prefix server run db:check`.
8. Start the frontend and API: `npm run dev`.

Frontend: http://localhost:5173  
API health: http://localhost:4000/api/health

## Neon database
The database schema is managed by the ordered SQL files in `server/sql/`. The migration runner records completed files in `schema_migrations` and skips them on later runs. Do not put a real connection string or JWT secret in GitHub source files.

For production, configure these private environment variables on the service hosting the Express API:
- `DATABASE_URL`: Neon connection string (use the pooled connection string where appropriate; keep SSL enabled).
- `JWT_SECRET`: random secret, at least 32 characters.
- `CLIENT_URL`: deployed frontend origin.
- `NODE_ENV=production`.

The frontend Vite dev server proxies `/api` to the local Express server. Production hosting must route API requests to the Express service and configure the frontend's API base/proxy accordingly.

## Real images and icons
- UI icons are rendered with Lucide React SVG components, not generated image files.
- The landing-page hero uses a real Unsplash photograph hosted by Unsplash, not AI-generated artwork.
- Keep future illustrations/photos sourced from genuine photography or licensed image libraries. Do not add AI-generated placeholder artwork.

## Project status
Features implemented across Phases 1–11 include authentication, role-based dashboards, opportunity review and applications, notifications, profile management and profile-based opportunity recommendations. The Neon database for Youth Connect has been created and migrations 001–006 have been applied and schema-checked.

CI, production deployment, live browser flows and authenticated API end-to-end behavior still need verification in the chosen hosting environment.
