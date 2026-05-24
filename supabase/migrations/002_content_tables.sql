-- AetherAI content tables + extended RLS
-- Run after schema.sql

CREATE TABLE IF NOT EXISTS training_scenarios (
  id TEXT PRIMARY KEY,
  role user_role NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  description TEXT NOT NULL,
  context TEXT NOT NULL,
  challenge TEXT NOT NULL,
  ideal_response TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS training_quiz_questions (
  id TEXT PRIMARY KEY,
  role user_role NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS training_prompt_examples (
  id TEXT PRIMARY KEY,
  role user_role NOT NULL,
  title TEXT NOT NULL,
  scenario TEXT NOT NULL,
  good_prompt TEXT NOT NULL,
  bad_prompt TEXT NOT NULL,
  expected_feedback JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS module_detailed_content (
  module_id TEXT PRIMARY KEY,
  overview TEXT NOT NULL,
  sections JSONB NOT NULL,
  key_takeaways JSONB NOT NULL,
  compliance_notes JSONB
);

CREATE TABLE IF NOT EXISTS app_metadata (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE training_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_prompt_examples ENABLE ROW LEVEL SECURITY;
ALTER TABLE module_detailed_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_metadata ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated read scenarios" ON training_scenarios
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated read quiz questions" ON training_quiz_questions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated read prompt examples" ON training_prompt_examples
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated read module content" ON module_detailed_content
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated read app metadata" ON app_metadata
  FOR SELECT TO authenticated USING (true);

-- Managers can upsert department adoption (server uses service role; this allows future manager UI)
CREATE POLICY "Managers upsert department adoption" ON department_adoption
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND (p.is_manager = TRUE OR p.is_admin = TRUE)
    )
  );

CREATE INDEX IF NOT EXISTS idx_training_scenarios_role ON training_scenarios(role);
CREATE INDEX IF NOT EXISTS idx_training_quiz_role ON training_quiz_questions(role, sort_order);
CREATE INDEX IF NOT EXISTS idx_training_prompt_role ON training_prompt_examples(role);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress(user_id);

-- Allow users to insert their own profile (signup trigger + onboarding upsert fallback)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users can insert own profile'
  ) THEN
    CREATE POLICY "Users can insert own profile" ON profiles
      FOR INSERT WITH CHECK (auth.uid() = id);
  END IF;
END $$;
