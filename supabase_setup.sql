-- =====================================================
-- AetherWeather Conversation Assistant Database Setup
-- =====================================================
-- Run this SQL in your Supabase SQL Editor
-- URL: https://fwexsafsqbviqlbdixxo.supabase.co

-- =====================================================
-- 1. Conversations Table
-- =====================================================
-- Stores all conversation messages between users and the AI assistant
CREATE TABLE IF NOT EXISTS conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  weather_context JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON conversations(created_at);

-- =====================================================
-- 2. User Preferences Table
-- =====================================================
-- Stores user location preferences (home, office) and notification settings
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  home_address TEXT,
  home_latitude DOUBLE PRECISION,
  home_longitude DOUBLE PRECISION,
  office_address TEXT,
  office_latitude DOUBLE PRECISION,
  office_longitude DOUBLE PRECISION,
  notification_preferences JSONB DEFAULT '{"proactive_alerts": true, "rain_alerts": true, "temperature_alerts": false}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for user preferences
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);

-- =====================================================
-- 3. Enable Row Level Security (RLS)
-- =====================================================
-- This ensures users can only access their own data
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 4. RLS Policies for Conversations Table
-- =====================================================
-- Allow users to view their own conversations
CREATE POLICY "Users can view their own conversations"
  ON conversations FOR SELECT
  USING (auth.uid() = user_id);

-- Allow users to insert their own conversations
CREATE POLICY "Users can insert their own conversations"
  ON conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Optional: Allow users to delete their own conversations
CREATE POLICY "Users can delete their own conversations"
  ON conversations FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- 5. RLS Policies for User Preferences Table
-- =====================================================
-- Allow users to view their own preferences
CREATE POLICY "Users can view their own preferences"
  ON user_preferences FOR SELECT
  USING (auth.uid() = user_id);

-- Allow users to insert their own preferences
CREATE POLICY "Users can insert their own preferences"
  ON user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own preferences
CREATE POLICY "Users can update their own preferences"
  ON user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- =====================================================
-- 6. Sample Data (Optional - for testing)
-- =====================================================
-- Uncomment below to insert sample preferences for testing
-- Replace 'your-user-id-here' with an actual user ID from auth.users

/*
INSERT INTO user_preferences (user_id, home_address, home_latitude, home_longitude, office_address, office_latitude, office_longitude)
VALUES (
  'your-user-id-here'::UUID,
  '123 Home Street, London, UK',
  51.5074,
  -0.1278,
  '456 Office Avenue, London, UK',
  51.5155,
  -0.0922
);
*/

-- =====================================================
-- 7. Verify Tables Created Successfully
-- =====================================================
-- Run this to check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('conversations', 'user_preferences');

-- =====================================================
-- Setup Complete!
-- =====================================================
-- Your database is now ready for the Weather Conversation Assistant feature.

