-- Create Dummy User for Development (Independent of Supabase Auth)
-- Execute this in Supabase SQL Editor after running the modified supabase-schema.sql

DO $$
DECLARE
  test_user_id UUID := uuid_generate_v4();
BEGIN
  -- Insert test user profile directly
  INSERT INTO public.user_profiles (id, email, full_name, default_location, default_latitude, default_longitude, preferences)
  VALUES (
    test_user_id,
    'dev@neodalsi.com',
    'Development User',
    'Melbourne, Australia',
    -37.8136,
    144.9631,
    '{"theme": "dark", "units": "metric", "notifications": true}'::jsonb
  );

  -- Insert saved locations for test user
  INSERT INTO public.saved_locations (user_id, location_name, latitude, longitude, country, is_default)
  VALUES 
    (test_user_id, 'Melbourne, Australia', -37.8136, 144.9631, 'Australia', true),
    (test_user_id, 'Sydney, Australia', -33.8688, 151.2093, 'Australia', false),
    (test_user_id, 'London, United Kingdom', 51.5074, -0.1278, 'United Kingdom', false),
    (test_user_id, 'New York, USA', 40.7128, -74.0060, 'United States', false);

  -- Insert sample weather events
  INSERT INTO public.weather_events (user_id, location_name, latitude, longitude, event_type, event_day, event_date, probability, severity, description, details)
  VALUES 
    (test_user_id, 'Melbourne, Australia', -37.8136, 144.9631, 'heatwave', 'Tomorrow', CURRENT_DATE + 1, 85, 'high', 'Heatwave conditions with temperatures reaching 38°C for 2 day(s)', '{"maxTemp": 38, "duration": 2, "uvIndex": 9.5}'::jsonb),
    (test_user_id, 'Melbourne, Australia', -37.8136, 144.9631, 'thunderstorm', 'Wednesday', CURRENT_DATE + 3, 75, 'moderate', 'Thunderstorm activity likely for 3 hour(s)', '{"expectedHours": 3, "temperature": 28}'::jsonb),
    (test_user_id, 'Melbourne, Australia', -37.8136, 144.9631, 'cold_front', 'Friday', CURRENT_DATE + 5, 80, 'high', 'Cooling trend: 12°C decrease', '{"temperatureChange": -12, "previousTemp": 28, "newTemp": 16}'::jsonb),
    (test_user_id, 'Sydney, Australia', -33.8688, 151.2093, 'heavy_rain', 'Thursday', CURRENT_DATE + 4, 70, 'moderate', 'Heavy rainfall expected (25.5mm) with 70% probability', '{"totalPrecipitation": 25.5, "maxProbability": 70}'::jsonb);

  -- Insert sample AI insights
  INSERT INTO public.ai_insights (user_id, location_name, latitude, longitude, insight_type, insight_text, weather_data, ai_model)
  VALUES 
    (test_user_id, 'Melbourne, Australia', -37.8136, 144.9631, 'current_conditions', 'High Temperature Alert: Current temperature is 32.5°C. The warm air mass is creating thermal expansion, leading to increased atmospheric pressure. UV index is 8.5. Stay hydrated, use sunscreen, and avoid prolonged sun exposure during peak hours.', '{"temp": 32.5, "humidity": 45, "uv": 8.5}'::jsonb, 'dalsi-ai'),
    (test_user_id, 'Melbourne, Australia', -37.8136, 144.9631, 'event_forecast', 'Top 3 significant weather events:\n1. Heatwave (85% probability) - Tomorrow through Wednesday\n2. Thunderstorm (75% probability) - Wednesday afternoon\n3. Cold front (80% probability) - Friday bringing 12°C temperature drop', '{"events": 3}'::jsonb, 'dalsi-ai'),
    (test_user_id, 'Sydney, Australia', -33.8688, 151.2093, 'volatility', 'Weather conditions are relatively stable. Temperature variability: 3.2°C, prepare for changing conditions.', '{"volatilityScore": 25.5}'::jsonb, 'dalsi-ai');

  -- Insert sample user activity
  INSERT INTO public.user_activity (user_id, activity_type, location_name, metadata)
  VALUES 
    (test_user_id, 'search', 'Melbourne, Australia', '{"searchTerm": "Melbourne"}'::jsonb),
    (test_user_id, 'view_forecast', 'Melbourne, Australia', '{"days": 7}'::jsonb),
    (test_user_id, 'view_radar', 'Melbourne, Australia', '{"duration": "2h"}'::jsonb),
    (test_user_id, 'generate_insight', 'Melbourne, Australia', '{"insightType": "event_forecast"}'::jsonb),
    (test_user_id, 'search', 'Sydney, Australia', '{"searchTerm": "Sydney"}'::jsonb);

  -- Output the test user ID for reference
  RAISE NOTICE 'Test user created with ID: %', test_user_id;
  RAISE NOTICE 'Email: dev@neodalsi.com';
  RAISE NOTICE 'Note: This user is managed independently of Supabase Auth.';
END $$;

-- Verify the data was inserted
SELECT 'User Profiles' as table_name, COUNT(*) as count FROM public.user_profiles
UNION ALL
SELECT 'Saved Locations', COUNT(*) FROM public.saved_locations
UNION ALL
SELECT 'Weather Events', COUNT(*) FROM public.weather_events
UNION ALL
SELECT 'AI Insights', COUNT(*) FROM public.ai_insights
UNION ALL
SELECT 'User Activity', COUNT(*) FROM public.user_activity;

-- Show the created user details
SELECT 
  up.email,
  up.full_name,
  up.default_location,
  COUNT(DISTINCT sl.id) as saved_locations_count,
  COUNT(DISTINCT we.id) as weather_events_count,
  COUNT(DISTINCT ai.id) as ai_insights_count
FROM public.user_profiles up
LEFT JOIN public.saved_locations sl ON up.id = sl.user_id
LEFT JOIN public.weather_events we ON up.id = we.user_id
LEFT JOIN public.ai_insights ai ON up.id = ai.user_id
WHERE up.email = 'dev@neodalsi.com'
GROUP BY up.id, up.email, up.full_name, up.default_location;

