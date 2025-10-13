# Supabase Setup Instructions for Aether Weather App

## Step 1: Execute Database Schema

1. Go to your Supabase project: https://fwexsafsqbviqlbdixxo.supabase.co
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `supabase-schema.sql`
5. Paste into the SQL Editor
6. Click **Run** to execute the script

This will create:
- ✅ User profiles table (independent of Supabase Auth)
- ✅ Saved locations table
- ✅ Weather events table
- ✅ AI insights table
- ✅ Weather cache table
- ✅ User activity table
- ✅ All necessary indexes
- ✅ Row Level Security (RLS) policies (based on `app.user_id` session variable)
- ✅ Triggers and functions

## Step 2: Verify Database Setup

Run this query in SQL Editor to verify tables were created:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see:
- ai_insights
- saved_locations
- user_activity
- user_profiles
- weather_cache
- weather_events

## Step 3: Test RLS Policies

Run this query to verify RLS is enabled:

```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

All tables should show `rowsecurity = true`

## Step 4: Create Test User (using `create-dummy-user.sql`)

1. Go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `create-dummy-user.sql`
4. Paste into the SQL Editor
5. Click **Run** to execute the script

This will create a dummy user `dev@neodalsi.com` directly in your `user_profiles` table along with sample data for saved locations, weather events, AI insights, and user activity.

## Database Credentials

**Supabase URL:**
```
https://fwexsafsqbviqlbdixxo.supabase.co
```

**Anon Key (Public):**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ3ZXhzYWZzcWJ2aXFsYmRpeHhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzMDI4ODEsImV4cCI6MjA3NTg3ODg4MX0.QstrR01doekHl2YK3EI-dVjMP49wWkjsDhUklsG_Wdk
```

**Database Connection (Direct):**
```
Host: aws-1-us-east-2.pooler.supabase.com
Port: 6543
Database: postgres
User: postgres.fwexsafsqbviqlbdixxo
Password: D@lveer@123
```

## Features Enabled

### 1. User Management (Independent)
- Users are managed directly in `public.user_profiles`
- Application handles its own user authentication and session management

### 2. Saved Locations
- Users can save multiple locations
- Set default location
- Quick access to favorite locations

### 3. Weather Events Tracking
- AI-detected events are saved to database
- View historical events
- Track event accuracy over time

### 4. AI Insights History
- All AI-generated insights are stored
- Review past analyses
- Compare predictions with actual weather

### 5. Weather Data Caching
- Reduces API calls
- 30-minute cache expiration
- Improves app performance

### 6. User Activity Analytics
- Track user interactions
- Analyze usage patterns
- Improve user experience

## Maintenance Scripts

### Clean Expired Cache
Run periodically to remove old cache entries:

```sql
SELECT clean_expired_weather_cache();
```

### Deactivate Past Events
Run daily to mark past events as inactive:

```sql
SELECT deactivate_past_weather_events();
```

### View User Statistics
```sql
SELECT 
  COUNT(*) as total_users,
  COUNT(CASE WHEN default_location IS NOT NULL THEN 1 END) as users_with_default_location
FROM user_profiles;
```

### View Active Events
```sql
SELECT 
  event_type,
  COUNT(*) as count,
  AVG(probability) as avg_probability
FROM weather_events
WHERE is_active = true
GROUP BY event_type
ORDER BY count DESC;
```

## Security Notes

1. **Never commit** the service role key to version control
2. The **anon key** is safe to use in client-side code
3. **RLS policies** are now based on `current_setting('app.user_id')` which your application must set for each request.
4. **Indexes** are optimized for common queries

## Troubleshooting

### Issue: Tables not created
- Check SQL Editor for error messages
- Ensure you have proper permissions
- Try running schema sections individually

### Issue: RLS blocking queries
- Verify your application is setting `app.user_id` session variable correctly for each request.
- Check RLS policies match your use case
- Use Supabase dashboard to test policies

### Issue: No data showing in app
- Verify data exists in Supabase Table Editor
- Ensure RLS policies allow read access

## Production Cleanup

Before deploying to production:

1. Remove any development-only code.
2. Verify RLS policies are enforced.

## Next Steps

After database setup:
1. Implement user authentication and session management within your application.
2. Ensure your application sets the `app.user_id` session variable for each Supabase request.
3. Test the app with pre-populated data.
4. Verify all CRUD operations work.
5. Validate RLS policies.
6. Check data persistence across sessions.

## Support

For Supabase-specific issues:
- Documentation: https://supabase.com/docs
- Community: https://github.com/supabase/supabase/discussions

For Aether app issues:
- Contact: www.neodalsi.com

