# Phase 8 — In-app Notifications

## Delivered
- Added a `notifications` table with user ownership, notification type, title, message, related application, read state and creation timestamp.
- Added youth-only API endpoints:
  - `GET /api/v1/notifications/me` — latest 50 notifications and unread count.
  - `PATCH /api/v1/notifications/:id/read` — mark one owned notification as read.
  - `PATCH /api/v1/notifications/read-all` — mark all of the signed-in youth user's notifications as read.
- When an organization changes an application to `reviewing`, `accepted` or `rejected`, the API inserts an in-app notification for the applicant in the same database transaction as the status change.
- Added a bilingual notification inbox to the youth dashboard, including unread count and read actions.

## Database migration
Run `server/sql/005_notifications.sql` in the same Neon database after migrations 001–004. Do not rerun or edit already-applied migrations.

Migration order:
1. `001_init.sql`
2. `002_auth_security.sql`
3. `003_opportunity_workflow.sql`
4. `004_application_management.sql`
5. `005_notifications.sql`

## API behavior
All notification endpoints require a valid Youth Connect JWT and the `youth` role. A youth can only read or update their own notifications. Status updates are restricted to the organization that owns the opportunity; accepted and rejected applications remain final as in Phase 7.

## Manual verification
1. Apply all migrations to Neon.
2. Sign in as an organization and create an opportunity.
3. Sign in as admin and publish it.
4. Sign in as a youth account and apply.
5. Sign in as the owning organization and change the application status.
6. Sign back in as the youth. Confirm the notification appears with an unread count.
7. Mark one notification read, then test “Mark all as read”.
8. Confirm another youth account cannot access the first youth's notifications.

## Not included / not yet verified
- Email, SMS, WhatsApp and push notifications are not configured.
- No external email provider credentials were supplied.
- No live Neon migration, browser end-to-end test, production build or deployment verification was performed as part of this change.
