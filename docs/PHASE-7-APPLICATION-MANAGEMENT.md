# Phase 7 — Application Management

## Features
- Organizations can view applications submitted to opportunities they own.
- Applicant information includes name, email, phone (when provided), district and sector (when provided), cover message, submission date and current status.
- Organization users can move an application to reviewing, accepted, or rejected.
- Updates are scoped to opportunities created by the signed-in organization.
- Accepted and rejected applications are final in this phase; only submitted and reviewing applications can be changed.
- Youth continue to see their application status in their own dashboard.

## Database
Run server/sql/004_application_management.sql after migrations 001–003. It adds indexes for organization application lists and status filtering. No existing application data is deleted.

## API
- GET /api/v1/organization/applications — organization-owned applications, JWT + organization role.
- PATCH /api/v1/organization/applications/:id/status — set reviewing, accepted, or rejected, JWT + organization role.
- Existing GET /api/v1/applications/me returns each youth user's application status.

## Security and limitations
- Organizations cannot view applications belonging to another organization.
- Organizations cannot change another organization's applications.
- No CV/document upload, email/SMS notifications, interview scheduling, or applicant messaging is included yet.
- Verify the workflow against a configured database and run a production build before release.
