# Phase 5 — Role-based dashboards

## Implemented
- Protected `GET /api/v1/dashboard/me` returns role-specific summary statistics.
- Admin: member/account/opportunity/course totals and a user list; admins can change a user's role.
- Mentor: assigned mentorship requests and accept/decline actions.
- Organization: own opportunity count and application count; own opportunity list endpoint.
- Youth: application, course-enrollment and mentorship-request counts.
- React dashboard workspace with role-aware panels and responsive layout.

## API
- `GET /api/v1/dashboard/me` — any signed-in user.
- `GET /api/v1/dashboard/admin/users` — admin only.
- `PATCH /api/v1/dashboard/admin/users/:id/role` — admin only; role is validated server-side.
- `GET /api/v1/dashboard/mentor/requests` — mentor only.
- `PATCH /api/v1/dashboard/mentor/requests/:id` — assigned mentor only; accepts or declines pending request.
- `GET /api/v1/dashboard/organization/opportunities` — organization only.

All routes verify the JWT and load the current role from the database. Hiding a frontend panel is not used as authorization.

## First administrator setup
Public registration deliberately creates only `youth` accounts. After a trusted owner creates their own account, connect to the Neon database using the database console and promote that account manually:

```sql
UPDATE users
SET role = 'admin', updated_at = NOW()
WHERE email = 'YOUR-OWN-VERIFIED-EMAIL';
```

Replace the email with the exact email used for the trusted owner account. Do not expose or commit database credentials. Once promoted, sign out and sign back in so the account's dashboard reflects its new role.

## Important limitations
- Organization opportunity creation/publishing and mentor self-onboarding/approval are not yet implemented.
- Youth application/course-enrollment creation flows are not yet implemented; this dashboard currently summarizes records created by later workflows.
- Admin role changes are powerful; only trusted admins should use them.
- No production build, live database test, or browser QA has been run in this phase. Apply the Phase 4 setup and both SQL migrations before testing.
