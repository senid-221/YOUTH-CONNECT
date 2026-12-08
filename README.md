# Youth Connect 🇷🇼

A bilingual (Kinyarwanda / English) youth opportunities and community platform for Rwanda.

## Product direction
- Jobs, internships, scholarships, grants and training opportunities
- Courses, youth events and mentorship
- Responsive, mobile-first experience
- Languages: Kinyarwanda and English
- Visual identity: deep royal/navy blue, white, yellow accents and African unity imagery

## Stack
- Frontend: React + Vite
- API: Express.js
- Database: PostgreSQL (Neon-ready)

## Run locally
1. Install Node.js 20+
2. Install frontend dependencies: `npm install`
3. Install API dependencies: `npm install --prefix server`
4. Copy `server/.env.example` to `server/.env` and configure `DATABASE_URL`
5. Run the app: `npm run dev`

Frontend: http://localhost:5173  
API health: http://localhost:4000/api/health

## Database
Run the SQL in `server/sql/001_init.sql` in the Neon SQL Editor. See `docs/PHASE-3-SETUP.md`.

## Current implementation status
This repository contains the initial frontend, Express API scaffold and Neon PostgreSQL schema. Authentication, protected admin workflows, real listings, and production deployment are subsequent implementation steps. Demo opportunity cards are illustrative only.

## UI reference
Preserve the approved Youth Connect direction: deep blue gradient, bold white hero heading with yellow emphasis, compact pill navigation, yellow primary CTA, outlined secondary CTA, African unity imagery, subtle Africa-inspired accents, and responsive layouts.
