-- Phase 7: application management
CREATE INDEX IF NOT EXISTS idx_applications_opportunity_status_created
  ON applications(opportunity_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_updated_at
  ON applications(updated_at DESC);
