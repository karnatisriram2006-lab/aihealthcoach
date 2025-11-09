/*
  # AI Health Coach Database Schema

  ## Overview
  Complete database schema for the AI Health Coach application including user profiles,
  health vitals tracking, diet plans, medicine reminders, and analytics.

  ## New Tables

  ### 1. profiles
  Extended user profile information beyond auth.users
  - `id` (uuid, references auth.users)
  - `name` (text)
  - `age` (integer)
  - `gender` (text)
  - `height` (numeric, in cm)
  - `weight` (numeric, in kg)
  - `goals` (text)
  - `preferences` (jsonb, for diet preferences)
  - `avatar_url` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. vitals
  Health vitals tracking with real-time data support
  - `id` (uuid)
  - `user_id` (uuid, references profiles)
  - `pulse_rate` (integer, bpm)
  - `blood_pressure_systolic` (integer, mmHg)
  - `blood_pressure_diastolic` (integer, mmHg)
  - `water_intake` (integer, ml)
  - `sleep_hours` (numeric)
  - `calories_burned` (integer)
  - `source` (text, manual/device)
  - `recorded_at` (timestamptz)
  - `created_at` (timestamptz)

  ### 3. diet_plans
  Personalized meal plans and nutrition tracking
  - `id` (uuid)
  - `user_id` (uuid, references profiles)
  - `plan_type` (text, veg/non-veg/vegan)
  - `breakfast` (jsonb)
  - `lunch` (jsonb)
  - `dinner` (jsonb)
  - `snacks` (jsonb)
  - `total_calories` (integer)
  - `is_active` (boolean)
  - `created_at` (timestamptz)

  ### 4. reminders
  Medicine and health reminders
  - `id` (uuid)
  - `user_id` (uuid, references profiles)
  - `medicine_name` (text)
  - `dosage` (text)
  - `time` (time)
  - `frequency` (text)
  - `start_date` (date)
  - `end_date` (date)
  - `is_active` (boolean)
  - `created_at` (timestamptz)

  ### 5. reminder_logs
  Track medicine intake
  - `id` (uuid)
  - `reminder_id` (uuid, references reminders)
  - `taken_at` (timestamptz)
  - `status` (text, taken/missed/skipped)

  ### 6. home_remedies
  Pre-seeded natural remedies database
  - `id` (uuid)
  - `symptom` (text)
  - `title` (text)
  - `remedy` (text)
  - `tags` (text array)
  - `created_at` (timestamptz)

  ### 7. remedy_bookmarks
  User bookmarked remedies
  - `id` (uuid)
  - `user_id` (uuid, references profiles)
  - `remedy_id` (uuid, references home_remedies)
  - `created_at` (timestamptz)

  ### 8. exercise_tips
  Pre-seeded exercise database
  - `id` (uuid)
  - `title` (text)
  - `description` (text)
  - `category` (text)
  - `difficulty` (text)
  - `duration_minutes` (integer)
  - `image_url` (text)
  - `created_at` (timestamptz)

  ### 9. doctor_consultations
  Doctor consultation requests
  - `id` (uuid)
  - `user_id` (uuid, references profiles)
  - `symptoms` (text)
  - `issue` (text)
  - `contact_info` (text)
  - `status` (text, pending/completed)
  - `created_at` (timestamptz)

  ### 10. connected_devices
  Bluetooth wearable device connections
  - `id` (uuid)
  - `user_id` (uuid, references profiles)
  - `device_name` (text)
  - `device_id` (text)
  - `device_type` (text)
  - `is_connected` (boolean)
  - `last_sync` (timestamptz)
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Policies ensure users can only access their own data
  - Public read access for home_remedies and exercise_tips
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  name text NOT NULL,
  age integer,
  gender text,
  height numeric,
  weight numeric,
  goals text,
  preferences jsonb DEFAULT '{}',
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create vitals table
CREATE TABLE IF NOT EXISTS vitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  pulse_rate integer,
  blood_pressure_systolic integer,
  blood_pressure_diastolic integer,
  water_intake integer DEFAULT 0,
  sleep_hours numeric,
  calories_burned integer DEFAULT 0,
  source text DEFAULT 'manual',
  recorded_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS vitals_user_id_idx ON vitals(user_id);
CREATE INDEX IF NOT EXISTS vitals_recorded_at_idx ON vitals(recorded_at DESC);

ALTER TABLE vitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own vitals"
  ON vitals FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own vitals"
  ON vitals FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own vitals"
  ON vitals FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own vitals"
  ON vitals FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create diet_plans table
CREATE TABLE IF NOT EXISTS diet_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  plan_type text NOT NULL,
  breakfast jsonb DEFAULT '{}',
  lunch jsonb DEFAULT '{}',
  dinner jsonb DEFAULT '{}',
  snacks jsonb DEFAULT '{}',
  total_calories integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS diet_plans_user_id_idx ON diet_plans(user_id);

ALTER TABLE diet_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own diet plans"
  ON diet_plans FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own diet plans"
  ON diet_plans FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own diet plans"
  ON diet_plans FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own diet plans"
  ON diet_plans FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create reminders table
CREATE TABLE IF NOT EXISTS reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  medicine_name text NOT NULL,
  dosage text NOT NULL,
  time time NOT NULL,
  frequency text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reminders_user_id_idx ON reminders(user_id);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reminders"
  ON reminders FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own reminders"
  ON reminders FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own reminders"
  ON reminders FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own reminders"
  ON reminders FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create reminder_logs table
CREATE TABLE IF NOT EXISTS reminder_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reminder_id uuid REFERENCES reminders(id) ON DELETE CASCADE NOT NULL,
  taken_at timestamptz DEFAULT now(),
  status text NOT NULL
);

CREATE INDEX IF NOT EXISTS reminder_logs_reminder_id_idx ON reminder_logs(reminder_id);

ALTER TABLE reminder_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view logs for own reminders"
  ON reminder_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM reminders
      WHERE reminders.id = reminder_logs.reminder_id
      AND reminders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert logs for own reminders"
  ON reminder_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM reminders
      WHERE reminders.id = reminder_logs.reminder_id
      AND reminders.user_id = auth.uid()
    )
  );

-- Create home_remedies table
CREATE TABLE IF NOT EXISTS home_remedies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symptom text NOT NULL,
  title text NOT NULL,
  remedy text NOT NULL,
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS home_remedies_symptom_idx ON home_remedies(symptom);

ALTER TABLE home_remedies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view home remedies"
  ON home_remedies FOR SELECT
  TO authenticated
  USING (true);

-- Create remedy_bookmarks table
CREATE TABLE IF NOT EXISTS remedy_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  remedy_id uuid REFERENCES home_remedies(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, remedy_id)
);

CREATE INDEX IF NOT EXISTS remedy_bookmarks_user_id_idx ON remedy_bookmarks(user_id);

ALTER TABLE remedy_bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks"
  ON remedy_bookmarks FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own bookmarks"
  ON remedy_bookmarks FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own bookmarks"
  ON remedy_bookmarks FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create exercise_tips table
CREATE TABLE IF NOT EXISTS exercise_tips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  difficulty text NOT NULL,
  duration_minutes integer NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE exercise_tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view exercise tips"
  ON exercise_tips FOR SELECT
  TO authenticated
  USING (true);

-- Create doctor_consultations table
CREATE TABLE IF NOT EXISTS doctor_consultations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  symptoms text NOT NULL,
  issue text NOT NULL,
  contact_info text NOT NULL,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS doctor_consultations_user_id_idx ON doctor_consultations(user_id);

ALTER TABLE doctor_consultations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own consultations"
  ON doctor_consultations FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own consultations"
  ON doctor_consultations FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create connected_devices table
CREATE TABLE IF NOT EXISTS connected_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  device_name text NOT NULL,
  device_id text NOT NULL,
  device_type text NOT NULL,
  is_connected boolean DEFAULT false,
  last_sync timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS connected_devices_user_id_idx ON connected_devices(user_id);

ALTER TABLE connected_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own devices"
  ON connected_devices FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own devices"
  ON connected_devices FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own devices"
  ON connected_devices FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own devices"
  ON connected_devices FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Insert sample home remedies
INSERT INTO home_remedies (symptom, title, remedy, tags) VALUES
('headache', 'Ginger Tea for Headaches', 'Brew fresh ginger tea by steeping sliced ginger in hot water for 10 minutes. Add honey and lemon. Drink 2-3 times daily.', ARRAY['headache', 'ginger', 'tea']),
('cold', 'Honey and Lemon for Cold', 'Mix 2 tablespoons of honey with fresh lemon juice in warm water. Drink 3 times daily to soothe throat and boost immunity.', ARRAY['cold', 'honey', 'immunity']),
('indigestion', 'Fennel Seeds for Digestion', 'Chew 1 teaspoon of fennel seeds after meals or brew fennel tea. Helps relieve bloating and indigestion.', ARRAY['indigestion', 'fennel', 'digestion']),
('insomnia', 'Chamomile Tea for Sleep', 'Drink chamomile tea 30 minutes before bedtime. Its natural compounds promote relaxation and better sleep.', ARRAY['insomnia', 'sleep', 'chamomile']),
('cough', 'Turmeric Milk for Cough', 'Add 1 teaspoon turmeric powder to warm milk with honey. Drink before bed to soothe cough and throat.', ARRAY['cough', 'turmeric', 'milk']),
('stress', 'Lavender Oil for Stress', 'Apply lavender essential oil to temples or add to diffuser. Its calming properties reduce stress and anxiety.', ARRAY['stress', 'lavender', 'relaxation']),
('acidity', 'Coconut Water for Acidity', 'Drink fresh coconut water on empty stomach. It neutralizes stomach acid and provides instant relief.', ARRAY['acidity', 'coconut', 'stomach']),
('sore throat', 'Salt Water Gargle', 'Mix 1/2 teaspoon salt in warm water and gargle 3 times daily. Reduces inflammation and kills bacteria.', ARRAY['throat', 'salt', 'gargle'])
ON CONFLICT DO NOTHING;

-- Insert sample exercise tips
INSERT INTO exercise_tips (title, description, category, difficulty, duration_minutes, image_url) VALUES
('Morning Yoga Flow', 'Start your day with a gentle yoga sequence including sun salutations, downward dog, and warrior poses. Perfect for flexibility and mindfulness.', 'Yoga', 'Beginner', 20, ''),
('HIIT Cardio Blast', 'High-intensity interval training with burpees, jumping jacks, and mountain climbers. Great for fat burning and cardiovascular health.', 'Cardio', 'Advanced', 30, ''),
('Meditation & Breathing', 'Guided meditation with deep breathing exercises. Reduces stress, improves focus, and promotes mental clarity.', 'Relaxation', 'Beginner', 15, ''),
('Strength Training Basics', 'Bodyweight exercises including push-ups, squats, lunges, and planks. Build muscle and improve overall strength.', 'Strength', 'Intermediate', 40, ''),
('Evening Stretching', 'Gentle stretching routine for end of day relaxation. Includes hamstring, hip, and shoulder stretches.', 'Flexibility', 'Beginner', 15, ''),
('Core Workout', 'Targeted abdominal exercises including crunches, leg raises, and bicycle kicks. Strengthen your core muscles.', 'Strength', 'Intermediate', 25, '')
ON CONFLICT DO NOTHING;