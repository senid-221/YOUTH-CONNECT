CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 full_name VARCHAR(160) NOT NULL,
 email VARCHAR(255) NOT NULL UNIQUE,
 phone VARCHAR(40),
 password_hash TEXT,
 role VARCHAR(24) NOT NULL DEFAULT 'youth' CHECK (role IN ('youth','mentor','organization','admin')),
 preferred_language VARCHAR(5) NOT NULL DEFAULT 'rw' CHECK (preferred_language IN ('rw','en')),
 location_province VARCHAR(100), location_district VARCHAR(100), location_sector VARCHAR(100),
 is_verified BOOLEAN NOT NULL DEFAULT FALSE, is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS opportunities (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title VARCHAR(220) NOT NULL,
 organization_name VARCHAR(180) NOT NULL, description TEXT NOT NULL,
 opportunity_type VARCHAR(40) NOT NULL CHECK (opportunity_type IN ('job','internship','scholarship','grant','training','volunteer','other')),
 location VARCHAR(180), application_url TEXT, deadline DATE,
 language VARCHAR(5) NOT NULL DEFAULT 'rw' CHECK (language IN ('rw','en')),
 status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','closed','archived')),
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS courses (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title VARCHAR(220) NOT NULL,
 provider_name VARCHAR(180), description TEXT NOT NULL, category VARCHAR(100),
 delivery_mode VARCHAR(20) NOT NULL DEFAULT 'online' CHECK (delivery_mode IN ('online','in_person','hybrid')),
 language VARCHAR(5) NOT NULL DEFAULT 'rw' CHECK (language IN ('rw','en')),
 course_url TEXT, status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS applications (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
 cover_message TEXT, status VARCHAR(20) NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','reviewing','accepted','rejected','withdrawn')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(user_id, opportunity_id)
);
CREATE TABLE IF NOT EXISTS course_enrollments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
 status VARCHAR(20) NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled','completed','cancelled')),
 enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(user_id,course_id)
);
CREATE TABLE IF NOT EXISTS events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title VARCHAR(220) NOT NULL, description TEXT NOT NULL,
 organizer_name VARCHAR(180), venue VARCHAR(220), starts_at TIMESTAMPTZ NOT NULL, ends_at TIMESTAMPTZ,
 registration_url TEXT, status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','cancelled','completed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS event_registrations (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE, registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(user_id,event_id)
);
CREATE TABLE IF NOT EXISTS mentorship_requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), youth_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 mentor_user_id UUID REFERENCES users(id) ON DELETE SET NULL, topic VARCHAR(180) NOT NULL, message TEXT,
 status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','completed','cancelled')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_opportunities_status_deadline ON opportunities(status,deadline);
CREATE INDEX IF NOT EXISTS idx_opportunities_type ON opportunities(opportunity_type);
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events(starts_at);