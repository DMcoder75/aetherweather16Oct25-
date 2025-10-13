-- Aether Weather App - Supabase Database Schema
-- Execute this script in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (independent of Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, -- Store hashed password for custom authentication
  full_name TEXT,
  email_verified BOOLEAN DEFAULT FALSE,
  enabled BOOLEAN DEFAULT TRUE,
  default_location TEXT,
  default_latitude DECIMAL(10, 8),
  default_longitude DECIMAL(11, 8),
  preferences JSONB DEFAULT 
'{}'
::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Saved locations for users
CREATE TABLE IF NOT EXISTS public.saved_locations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  country TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, location_name)
);

-- Weather events detected by AI
CREATE TABLE IF NOT EXISTS public.weather_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  event_type TEXT NOT NULL, -- heatwave, cold_snap, heavy_rain, thunderstorm, strong_wind, cold_front, warm_front
  event_day TEXT NOT NULL,
  event_date DATE NOT NULL,
  probability INTEGER NOT NULL,
  severity TEXT, -- moderate, high, extreme
  description TEXT NOT NULL,
  details JSONB,
  detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- AI insights history
CREATE TABLE IF NOT EXISTS public.ai_insights (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  insight_type TEXT NOT NULL, -- current_conditions, event_forecast, detailed_analysis, volatility
  insight_text TEXT NOT NULL,
  weather_data JSONB, -- Store relevant weather data snapshot
  ai_model TEXT DEFAULT 
'dalsi-ai'
, -- dalsi-ai, dalsi-vi
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Weather data cache (to reduce API calls)
CREATE TABLE IF NOT EXISTS public.weather_cache (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  location_name TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  weather_data JSONB NOT NULL,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL 
'30 minutes'
,
  UNIQUE(latitude, longitude)
);

-- User activity log
CREATE TABLE IF NOT EXISTS public.user_activity (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL, -- search, view_forecast, view_radar, generate_insight
  location_name TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_saved_locations_user_id ON public.saved_locations(user_id);
CREATE INDEX IF NOT EXISTS idx_weather_events_user_id ON public.weather_events(user_id);
CREATE INDEX IF NOT EXISTS idx_weather_events_date ON public.weather_events(event_date);
CREATE INDEX IF NOT EXISTS idx_weather_events_active ON public.weather_events(is_active);
CREATE INDEX IF NOT EXISTS idx_ai_insights_user_id ON public.ai_insights(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_created_at ON public.ai_insights(created_at);
CREATE INDEX IF NOT EXISTS idx_weather_cache_location ON public.weather_cache(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_weather_cache_expires ON public.weather_cache(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON public.user_activity(user_id);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;

-- User profiles policies
-- Assuming the application will set a session variable 'app.user_id' for RLS
CREATE POLICY "Users can view their own profile"
  ON public.user_profiles FOR SELECT
  USING (id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can update their own profile"
  ON public.user_profiles FOR UPDATE
  USING (id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can insert their own profile"
  ON public.user_profiles FOR INSERT
  WITH CHECK (id = current_setting(
'app.user_id'
)::uuid);

-- Saved locations policies
CREATE POLICY "Users can view their own saved locations"
  ON public.saved_locations FOR SELECT
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can insert their own saved locations"
  ON public.saved_locations FOR INSERT
  WITH CHECK (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can update their own saved locations"
  ON public.saved_locations FOR UPDATE
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can delete their own saved locations"
  ON public.saved_locations FOR DELETE
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

-- Weather events policies
CREATE POLICY "Users can view their own weather events"
  ON public.weather_events FOR SELECT
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can insert their own weather events"
  ON public.weather_events FOR INSERT
  WITH CHECK (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can update their own weather events"
  ON public.weather_events FOR UPDATE
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

-- AI insights policies
CREATE POLICY "Users can view their own AI insights"
  ON public.ai_insights FOR SELECT
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can insert their own AI insights"
  ON public.ai_insights FOR INSERT
  WITH CHECK (user_id = current_setting(
'app.user_id'
)::uuid);

-- Weather cache policies (public read, system write)
CREATE POLICY "Anyone can view weather cache"
  ON public.weather_cache FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage weather cache"
  ON public.weather_cache FOR ALL
  USING (true);

-- User activity policies
CREATE POLICY "Users can view their own activity"
  ON public.user_activity FOR SELECT
  USING (user_id = current_setting(
'app.user_id'
)::uuid);

CREATE POLICY "Users can insert their own activity"
  ON public.user_activity FOR INSERT
  WITH CHECK (user_id = current_setting(
'app.user_id'
)::uuid);

-- Functions and Triggers

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for user_profiles
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to clean expired weather cache
CREATE OR REPLACE FUNCTION clean_expired_weather_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM public.weather_cache WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to deactivate past weather events
CREATE OR REPLACE FUNCTION deactivate_past_weather_events()
RETURNS void AS $$
BEGIN
  UPDATE public.weather_events 
  SET is_active = FALSE 
  WHERE event_date < CURRENT_DATE AND is_active = TRUE;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;



COMMENT ON TABLE public.user_profiles IS 
'User profile information, independent of Supabase auth'
;
COMMENT ON TABLE public.saved_locations IS 
'User saved locations for quick access'
;
COMMENT ON TABLE public.weather_events IS 
'AI-detected weather events with probabilities'
;
COMMENT ON TABLE public.ai_insights IS 
'Historical AI-generated weather insights'
;
COMMENT ON TABLE public.weather_cache IS 
'Cached weather data to reduce API calls'
;
COMMENT ON TABLE public.user_activity IS 
'User activity tracking for analytics'
;



-- Function to set session variables for RLS
-- This allows the client to set app.user_id for RLS policies
CREATE OR REPLACE FUNCTION set_config(key TEXT, value TEXT)
RETURNS void AS $$
BEGIN
  PERFORM set_config(key, value, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION set_config(TEXT, TEXT) TO anon, authenticated;

