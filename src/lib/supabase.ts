import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  height: number | null;
  weight: number | null;
  goals: string | null;
  preferences: Record<string, unknown>;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Vital = {
  id: string;
  user_id: string;
  pulse_rate: number | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  water_intake: number;
  sleep_hours: number | null;
  calories_burned: number;
  source: string;
  recorded_at: string;
  created_at: string;
};

export type DietPlan = {
  id: string;
  user_id: string;
  plan_type: string;
  breakfast: Record<string, unknown>;
  lunch: Record<string, unknown>;
  dinner: Record<string, unknown>;
  snacks: Record<string, unknown>;
  total_calories: number;
  is_active: boolean;
  created_at: string;
};

export type Reminder = {
  id: string;
  user_id: string;
  medicine_name: string;
  dosage: string;
  time: string;
  frequency: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
};

export type HomeRemedy = {
  id: string;
  symptom: string;
  title: string;
  remedy: string;
  tags: string[];
  created_at: string;
};

export type ExerciseTip = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  duration_minutes: number;
  image_url: string | null;
  created_at: string;
};

export type ConnectedDevice = {
  id: string;
  user_id: string;
  device_name: string;
  device_id: string;
  device_type: string;
  is_connected: boolean;
  last_sync: string | null;
  created_at: string;
};
