-- ============================================
-- UPDATE FOR JOB DESCRIPTION & INDUSTRY
-- Run this AFTER supabase_schema_v2.sql
-- ============================================

-- Add new columns to interviews table
ALTER TABLE interviews 
ADD COLUMN IF NOT EXISTS industry text,
ADD COLUMN IF NOT EXISTS job_description text;

-- Update the index
CREATE INDEX IF NOT EXISTS idx_interviews_industry ON interviews(industry);

-- That's it! Now interviews table has:
-- - role (required)
-- - industry (optional - from dropdown or custom)
-- - experience (required)
-- - job_description (optional - if user provides)
-- - All existing fields (transcript, feedback, scores, etc.)

-- Verify
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'interviews'
ORDER BY ordinal_position;
