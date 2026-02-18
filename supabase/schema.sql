-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_unit TEXT NOT NULL DEFAULT 'lbs' CHECK (preferred_unit IN ('lbs', 'kg')),
  show_bmi BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Weight logs table
CREATE TABLE IF NOT EXISTS weight_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  weight NUMERIC(5, 2) NOT NULL CHECK (weight > 0),
  unit TEXT NOT NULL CHECK (unit IN ('lbs', 'kg')),
  notes TEXT,
  logged_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Food logs table
CREATE TABLE IF NOT EXISTS food_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  meal_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('blood_sugar_friendly', 'moderate', 'inflammatory')),
  notes TEXT,
  logged_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Favorite meals table
CREATE TABLE IF NOT EXISTS favorite_meals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  meal_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('blood_sugar_friendly', 'moderate', 'inflammatory')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, meal_name)
);

-- Symptom logs table
CREATE TABLE IF NOT EXISTS symptom_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  symptom_type TEXT NOT NULL,
  severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 5),
  logged_at DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, symptom_type, logged_at)
);

-- Custom symptoms table
CREATE TABLE IF NOT EXISTS custom_symptoms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, name)
);

-- Cycle logs table
CREATE TABLE IF NOT EXISTS cycle_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE,
  spotting BOOLEAN NOT NULL DEFAULT false,
  ovulation_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Lifestyle logs table
CREATE TABLE IF NOT EXISTS lifestyle_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  logged_at DATE NOT NULL,
  sleep_hours NUMERIC(4, 2) CHECK (sleep_hours >= 0 AND sleep_hours <= 24),
  sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 5),
  exercise_type TEXT,
  exercise_duration INTEGER CHECK (exercise_duration >= 0),
  exercise_intensity TEXT CHECK (exercise_intensity IN ('low', 'medium', 'high')),
  stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 5),
  stress_note TEXT,
  water_intake_ml INTEGER CHECK (water_intake_ml >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, logged_at)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_weight_logs_user_id ON weight_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_weight_logs_logged_at ON weight_logs(logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_food_logs_user_id ON food_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_logged_at ON food_logs(logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_favorite_meals_user_id ON favorite_meals(user_id);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_id ON symptom_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_logged_at ON symptom_logs(logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_custom_symptoms_user_id ON custom_symptoms(user_id);
CREATE INDEX IF NOT EXISTS idx_cycle_logs_user_id ON cycle_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_cycle_logs_period_start ON cycle_logs(period_start DESC);
CREATE INDEX IF NOT EXISTS idx_lifestyle_logs_user_id ON lifestyle_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_lifestyle_logs_logged_at ON lifestyle_logs(logged_at DESC);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE lifestyle_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for weight_logs table
CREATE POLICY "Users can view own weight logs" ON weight_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own weight logs" ON weight_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own weight logs" ON weight_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own weight logs" ON weight_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for food_logs table
CREATE POLICY "Users can view own food logs" ON food_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own food logs" ON food_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own food logs" ON food_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own food logs" ON food_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for favorite_meals table
CREATE POLICY "Users can view own favorite meals" ON favorite_meals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own favorite meals" ON favorite_meals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own favorite meals" ON favorite_meals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorite meals" ON favorite_meals
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for symptom_logs table
CREATE POLICY "Users can view own symptom logs" ON symptom_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own symptom logs" ON symptom_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own symptom logs" ON symptom_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own symptom logs" ON symptom_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for custom_symptoms table
CREATE POLICY "Users can view own custom symptoms" ON custom_symptoms
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own custom symptoms" ON custom_symptoms
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own custom symptoms" ON custom_symptoms
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own custom symptoms" ON custom_symptoms
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for cycle_logs table
CREATE POLICY "Users can view own cycle logs" ON cycle_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cycle logs" ON cycle_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cycle logs" ON cycle_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cycle logs" ON cycle_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for lifestyle_logs table
CREATE POLICY "Users can view own lifestyle logs" ON lifestyle_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lifestyle logs" ON lifestyle_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lifestyle logs" ON lifestyle_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own lifestyle logs" ON lifestyle_logs
  FOR DELETE USING (auth.uid() = user_id);

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, preferred_unit, show_bmi)
  VALUES (NEW.id, 'lbs', false);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on users table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
