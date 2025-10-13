# Dummy User Setup Guide (Independent User Management)

This guide outlines how to create a dummy user directly in the `user_profiles` table, bypassing Supabase's `auth.users` system. This is suitable when your application handles its own authentication.

## Step 1: Run the `create-dummy-user.sql` Script

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/fwexsafsqbviqlbdixxo
2. Navigate to **SQL Editor** in the left sidebar.
3. Click **New Query**.
4. Copy the entire contents of the `create-dummy-user.sql` file (provided in the previous message).
5. Paste into the SQL Editor.
6. Click **Run** to execute the script.

This script will:
- Generate a new UUID for the dummy user.
- Insert a user profile for `dev@neodalsi.com` directly into the `public.user_profiles` table.
- Populate sample data for saved locations, weather events, and AI insights linked to this dummy user.

## Dummy User Credentials

**Email**: `dev@neodalsi.com`  
**Password**: (Not applicable for direct database insertion; your application will manage this)

## What Gets Created

### User Profile
- Full Name: Development User
- Default Location: Melbourne, Australia
- Coordinates: -37.8136, 144.9631
- Preferences: Dark theme, metric units, notifications enabled

### Saved Locations (4)
1. **Melbourne, Australia** (default) - -37.8136, 144.9631
2. **Sydney, Australia** - -33.8688, 151.2093
3. **London, United Kingdom** - 51.5074, -0.1278
4. **New York, USA** - 40.7128, -74.0060

### Weather Events (4)
1. **Heatwave** - Tomorrow, 85% probability, high severity
   - Melbourne, 38°C for 2 days
2. **Thunderstorm** - Wednesday, 75% probability, moderate severity
   - Melbourne, 3 hours expected
3. **Cold Front** - Friday, 80% probability, high severity
   - Melbourne, 12°C temperature drop
4. **Heavy Rain** - Thursday, 70% probability, moderate severity
   - Sydney, 25.5mm expected

### AI Insights (3)
1. **Current Conditions** - High temperature alert for Melbourne
2. **Event Forecast** - Top 3 significant weather events
3. **Volatility Analysis** - Stable conditions for Sydney

### User Activity (5)
1. Search for Melbourne
2. View 7-day forecast for Melbourne
3. View radar for Melbourne
4. Generate event forecast insight
5. Search for Sydney

## Testing the Dummy User

Since you are managing authentication outside of Supabase `auth.users`, your application will need to:

1. Implement its own user authentication mechanism (e.g., login form).
2. Upon successful authentication, retrieve or generate a `user_id` (UUID) for the logged-in user.
3. **Crucially, set the `app.user_id` session variable in Supabase for each request.** This is how the RLS policies will know which user's data to allow access to.

Example of setting `app.user_id` in your application (e.g., in a Supabase client wrapper or middleware):

```javascript
// Assuming `supabase` is your initialized Supabase client and `currentUserId` is the ID of the logged-in user

async function makeSupabaseRequest(userId, requestFunction) {
  await supabase.rpc(
    'set_config',
    { key: 'app.user_id', value: userId }
  );
  return requestFunction();
}

// Then use it like:
// makeSupabaseRequest(currentUserId, () => supabase.from('saved_locations').select('*'));
```

**Note:** You will need to create a `set_config` function in your Supabase database if it doesn't exist, or use a different method to set session variables. A simple `set_config` function can be:

```sql
CREATE OR REPLACE FUNCTION set_config(key text, value text)
RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config(key, value, false);
  RETURN value;
END;
$$;
```

### Verify Data in Supabase Dashboard

### Check User Profile
1. Go to **Table Editor** > **user_profiles**
2. You should see `dev@neodalsi.com` with Melbourne as default location

### Check Saved Locations
1. Go to **Table Editor** > **saved_locations**
2. You should see 4 locations for the dev user

### Check Weather Events
1. Go to **Table Editor** > **weather_events**
2. You should see 4 active events

### Check AI Insights
1. Go to **Table Editor** > **ai_insights**
2. You should see 3 insights

## Reset Dummy User Data

To clear and recreate the dummy user data:

```sql
-- Delete all data for dev user
DELETE FROM public.user_activity WHERE user_id IN (SELECT id FROM public.user_profiles WHERE email = 'dev@neodalsi.com');
DELETE FROM public.ai_insights WHERE user_id IN (SELECT id FROM public.user_profiles WHERE email = 'dev@neodalsi.com');
DELETE FROM public.weather_events WHERE user_id IN (SELECT id FROM public.user_profiles WHERE email = 'dev@neodalsi.com');
DELETE FROM public.saved_locations WHERE user_id IN (SELECT id FROM public.user_profiles WHERE email = 'dev@neodalsi.com');
DELETE FROM public.user_profiles WHERE email = 'dev@neodalsi.com';

-- Then re-run create-dummy-user.sql
```

## Production Cleanup

Before deploying to production:

1. Delete the dummy user data if not needed in production.
2. Ensure your application's authentication and user management are robust and secure.

## Next Steps

After setting up the dummy user:
1. Implement your application's custom authentication flow.
2. Ensure the `app.user_id` session variable is correctly set for all Supabase interactions.
3. Test the app with pre-populated data.
4. Verify all CRUD operations work.
5. Validate RLS policies.
6. Check data persistence across sessions.

