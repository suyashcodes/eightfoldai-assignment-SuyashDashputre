-- ============================================
-- INTERVIEW PRACTICE PARTNER - DATABASE SCHEMA V2
-- This is the NEW schema with complete interview storage
-- Run this AFTER the initial schema (supabase_schema.sql)
-- ============================================

-- Drop existing interviews and messages tables if you want fresh start
-- CAUTION: This will delete all existing data
-- DROP TABLE IF EXISTS messages CASCADE;
-- DROP TABLE IF EXISTS interviews CASCADE;

-- Recreate interviews table with better structure
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS interviews CASCADE;

CREATE TABLE interviews (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  
  -- Interview Configuration
  role text NOT NULL,
  category text NOT NULL,
  experience text NOT NULL,
  
  -- Interview Status
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  started_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  ended_at timestamp with time zone,
  
  -- Complete Transcript stored as JSON
  -- Format: [{"role": "assistant", "content": "...", "timestamp": "..."}, {"role": "user", "content": "...", "timestamp": "..."}]
  transcript jsonb DEFAULT '[]'::jsonb,
  
  -- Feedback & Scores
  overall_score integer CHECK (overall_score >= 0 AND overall_score <= 10),
  communication_score integer CHECK (communication_score >= 0 AND communication_score <= 10),
  technical_score integer CHECK (technical_score >= 0 AND technical_score <= 10),
  
  -- Detailed Feedback as JSON
  -- Format: {"strengths": [...], "improvements": [...], "summary": "..."}
  feedback jsonb,
  
  -- Metadata
  duration_minutes integer,
  question_count integer DEFAULT 0,
  
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for interviews
CREATE POLICY "Users can view their own interviews" 
  ON interviews FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interviews" 
  ON interviews FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own interviews" 
  ON interviews FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own interviews" 
  ON interviews FOR DELETE 
  USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX idx_interviews_user_id ON interviews(user_id);
CREATE INDEX idx_interviews_created_at ON interviews(created_at DESC);
CREATE INDEX idx_interviews_status ON interviews(status);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_interviews_updated_at 
  BEFORE UPDATE ON interviews 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to get user's interview statistics
CREATE OR REPLACE FUNCTION get_user_interview_stats(user_uuid uuid)
RETURNS TABLE (
  total_interviews bigint,
  completed_interviews bigint,
  average_score numeric,
  total_questions bigint,
  total_duration_minutes bigint,
  best_score integer,
  recent_improvement numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::bigint as total_interviews,
    COUNT(*) FILTER (WHERE status = 'completed')::bigint as completed_interviews,
    ROUND(AVG(overall_score), 1) as average_score,
    SUM(question_count)::bigint as total_questions,
    SUM(duration_minutes)::bigint as total_duration_minutes,
    MAX(overall_score) as best_score,
    CASE 
      WHEN COUNT(*) >= 2 THEN
        (SELECT ROUND(AVG(overall_score), 1) FROM (
          SELECT overall_score FROM interviews 
          WHERE user_id = user_uuid AND status = 'completed'
          ORDER BY created_at DESC LIMIT 2
        ) recent) - (SELECT ROUND(AVG(overall_score), 1) FROM (
          SELECT overall_score FROM interviews 
          WHERE user_id = user_uuid AND status = 'completed'
          ORDER BY created_at DESC LIMIT 4 OFFSET 2
        ) older)
      ELSE 0
    END as recent_improvement
  FROM interviews
  WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to append message to transcript
CREATE OR REPLACE FUNCTION append_message_to_interview(
  interview_uuid uuid,
  message_role text,
  message_content text
)
RETURNS void AS $$
BEGIN
  UPDATE interviews
  SET 
    transcript = transcript || jsonb_build_array(
      jsonb_build_object(
        'role', message_role,
        'content', message_content,
        'timestamp', to_char(timezone('utc'::text, now()), 'HH24:MI:SS')
      )
    ),
    question_count = CASE 
      WHEN message_role = 'assistant' THEN question_count + 1
      ELSE question_count
    END,
    updated_at = timezone('utc'::text, now())
  WHERE id = interview_uuid;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Uncomment below to insert sample data
/*
-- This assumes you have a user with this ID
INSERT INTO interviews (
  user_id,
  role,
  category,
  experience,
  status,
  transcript,
  overall_score,
  communication_score,
  technical_score,
  feedback,
  question_count,
  duration_minutes
) VALUES (
  'your-user-id-here',
  'Frontend Developer',
  'Software Engineering',
  '3-5 years (Mid)',
  'completed',
  '[
    {"role": "assistant", "content": "Tell me about your experience with React.", "timestamp": "10:30:15"},
    {"role": "user", "content": "I have 3 years of experience building React applications...", "timestamp": "10:30:45"},
    {"role": "assistant", "content": "Can you describe a challenging bug you fixed?", "timestamp": "10:31:20"}
  ]'::jsonb,
  8,
  9,
  7,
  '{
    "strengths": ["Clear communication", "Good technical knowledge", "Professional demeanor"],
    "improvements": ["Provide more specific examples", "Elaborate on problem-solving approach"],
    "summary": "Strong candidate with good React fundamentals and communication skills."
  }'::jsonb,
  5,
  12
);
*/

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('interviews', 'profiles');

-- Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'interviews';

-- Test the stats function (replace with your user ID)
-- SELECT * FROM get_user_interview_stats('your-user-id-here');

