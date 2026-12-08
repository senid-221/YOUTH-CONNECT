# Phase 10 — User Profiles

## Delivered

- Authenticated `GET /api/v1/profile/me` and `PATCH /api/v1/profile/me` endpoints.
- Profile fields for all account roles: full name, phone, province, district, sector, education, skills, short bio, preferred language and profile photo URL.
- Zod validation, ownership enforced by deriving the user ID from the authenticated session, and safe field allow-listing.
- Responsive bilingual profile editor in the role dashboard.
- Simple profile-completion indicator.
- Added an API test confirming the profile endpoint is protected.

## Database

Run `server/sql/006_profiles.sql` in Neon after migrations 001–005.

## Profile image note

This phase stores an externally hosted image URL only. It does not upload image files or provide image storage. Add a storage provider and validate uploaded file types/sizes before enabling direct uploads.

## Local verification

```bash
npm install
npm install --prefix server
npm --prefix server test
npm run build
```

GitHub Actions runs the same backend test and frontend build checks. Confirm the run in the repository Actions tab. A green CI result is not evidence that the Neon migration has been applied; verify the migration separately in Neon.
