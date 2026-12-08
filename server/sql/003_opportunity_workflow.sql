-- Phase 6: opportunity moderation workflow
ALTER TABLE opportunities DROP CONSTRAINT IF EXISTS opportunities_status_check;
ALTER TABLE opportunities ADD CONSTRAINT opportunities_status_check
  CHECK (status IN ('draft','pending_review','published','rejected','closed','archived'));
CREATE INDEX IF NOT EXISTS idx_opportunities_review_queue
  ON opportunities(status, created_at ASC);
