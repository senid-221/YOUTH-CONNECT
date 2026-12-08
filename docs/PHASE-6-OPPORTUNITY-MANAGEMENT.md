# Phase 6 — Opportunity Management

## What is included
- Organization accounts can submit jobs, internships, scholarships, grants, training, volunteer and other opportunities.
- New submissions enter `pending_review`; organizations cannot publish directly.
- Administrators can review the queue and approve (publish) or reject a submission.
- Public opportunity listing remains restricted to `published` records.
- Youth accounts can apply to published, not-yet-expired opportunities and review their application history.
- Duplicate applications are prevented by the existing unique constraint on `(user_id, opportunity_id)`.

## Deploy database migration
Run the migrations in order in the Neon SQL Editor:
1. `server/sql/001_init.sql`
2. `server/sql/002_auth_security.sql`
3. `server/sql/003_opportunity_workflow.sql`

The third migration adds `pending_review` and `rejected` to the opportunity status constraint and indexes the moderation queue.

## API routes
- `POST /api/v1/organization/opportunities` — organization submission (JWT).
- `GET /api/v1/organization/opportunities` — own submissions and application counts (JWT).
- `GET /api/v1/admin/opportunities/pending` — admin review queue (JWT, admin only).
- `PATCH /api/v1/admin/opportunities/:id/review` — approve or reject (JWT, admin only).
- `POST /api/v1/applications` — youth application (JWT, youth only).
- `GET /api/v1/applications/me` — youth application history (JWT, youth only).
- `GET /api/v1/opportunities` — public published opportunities.

## Workflow
1. Admin promotes a trusted organization account to the `organization` role.
2. Organization submits a complete listing.
3. Admin reviews and publishes or rejects it.
4. Published listings appear to youth accounts.
5. Youth apply; organizations see application totals for each of their listings.

## Notes
- Configure the backend environment and database before expecting live records.
- No file/CV upload, email notifications, applicant review/status management, or organization-side applicant detail view is included yet.
- The application submission is recorded in the database; when an external application URL is supplied, youth can also open that external application site.
- Run a production build and test the API against a configured Neon database before production release.
