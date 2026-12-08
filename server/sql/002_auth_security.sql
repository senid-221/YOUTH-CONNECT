-- Phase 4 authentication: indexed email lookup.
-- password_hash remains nullable for legacy/invited accounts; new registrations always set a bcrypt hash.
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
