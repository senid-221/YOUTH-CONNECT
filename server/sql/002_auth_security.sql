-- Phase 4: authentication hardening.
-- Existing users.password_hash is used for bcrypt hashes. No plain-text passwords are stored.
ALTER TABLE users ALTER COLUMN password_hash SET NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
