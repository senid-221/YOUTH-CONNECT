-- Phase 4 authentication: enforce case-insensitive unique email addresses.
-- Resolve any pre-existing case-only duplicates before applying this migration.
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
