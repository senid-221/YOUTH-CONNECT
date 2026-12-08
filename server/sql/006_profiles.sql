-- Phase 10: profile details
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio VARCHAR(1200);
ALTER TABLE users ADD COLUMN IF NOT EXISTS education VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS skills TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo_url TEXT;
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location_province, location_district);
