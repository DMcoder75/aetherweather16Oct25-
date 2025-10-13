# Aether Weather App - Authentication Setup

## Overview

The Aether Weather App uses a hybrid authentication system that combines:

1. **Supabase** - User profile storage with custom fields (`enabled`, `email_verified`)
2. **Firebase Auth** - Token-based authentication and session management
3. **Custom Password Hashing** - SHA-256 password hashing (client-side for prototype)

This approach allows independent user management in Supabase while leveraging Firebase Auth for secure token-based authentication.

## Database Schema

The `user_profiles` table includes the following authentication-related columns:

- `id` (UUID, PRIMARY KEY) - Uses Firebase UID for consistency
- `email` (TEXT, UNIQUE, NOT NULL) - User's email address
- `password_hash` (TEXT, NOT NULL) - SHA-256 hashed password
- `email_verified` (BOOLEAN, DEFAULT FALSE) - Email verification status
- `enabled` (BOOLEAN, DEFAULT TRUE) - Account enabled/disabled status

## Setup Instructions

### 1. Update Supabase Schema

If you're setting up a new database, run the complete schema:

```bash
# Execute supabase-schema.sql in your Supabase SQL Editor
```

If you have an existing database, run the migration script:

```bash
# Execute add-auth-columns-migration.sql in your Supabase SQL Editor
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `aether-weatherapp`
3. Navigate to **Project Settings** > **General**
4. Scroll to **Your apps** section
5. If you haven't added a web app, click **Add app** and select **Web**
6. Copy your Firebase configuration
7. Update `src/lib/firebaseConfig.js` with your actual Firebase config values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

### 3. Enable Firebase Authentication

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Enable **Email/Password** authentication
3. (Optional) Configure email verification settings under **Templates**

## Authentication Flow

### Sign Up

1. User enters email, password, and full name in `AuthPage`
2. **Firebase Auth**: User is created with `createUserWithEmailAndPassword()`
3. Firebase returns a UID for the new user
4. **Password Hashing**: Password is hashed using SHA-256
5. **Supabase**: User profile is created in `user_profiles` table with:
   - `id` = Firebase UID
   - `email` = user's email
   - `password_hash` = SHA-256 hash
   - `email_verified` = Firebase's initial verification status
   - `enabled` = `true` (default)
6. User is automatically logged in with Firebase session
7. `app.user_id` is set for RLS

### Sign In

1. User enters email and password in `AuthPage`
2. **Supabase Check**: System fetches user profile from Supabase by email
3. **Enabled Check**: System verifies `enabled` is `true`
   - If disabled, login fails with error message
4. **Password Verification**: Password is hashed and compared with stored hash
5. **Firebase Auth**: If valid, authenticate with `signInWithEmailAndPassword()`
6. **UID Verification**: Ensure Firebase UID matches Supabase ID
7. **Email Verification**: Update `email_verified` status from Firebase
8. User is logged in and `app.user_id` is set for RLS
9. If `email_verified` is false, a warning is shown (non-blocking)

### Sign Out

1. User clicks sign out button in the Quick Menu
2. User ID is removed from localStorage
3. Firebase auth session is cleared with `signOut()`
4. User is redirected to login page

### Session Persistence

- **Firebase Auth State Listener**: `SupabaseContext` listens for Firebase auth state changes
- When Firebase detects a session, it fetches the user profile from Supabase
- Session persists across page refreshes automatically via Firebase
- If user exists in Firebase but not Supabase, user is signed out (data integrity check)

## User Account Management

### Disabling a User Account

To disable a user account (e.g., for moderation or security):

```sql
UPDATE public.user_profiles 
SET enabled = FALSE 
WHERE email = 'user@example.com';
```

Disabled users will not be able to log in and will see: "Your account has been disabled. Please contact support."

### Enabling a User Account

To re-enable a disabled account:

```sql
UPDATE public.user_profiles 
SET enabled = TRUE 
WHERE email = 'user@example.com';
```

### Verifying User Email

Email verification is managed by Firebase Auth. To manually verify a user's email in Supabase:

```sql
UPDATE public.user_profiles 
SET email_verified = TRUE 
WHERE email = 'user@example.com';
```

Note: This only updates the Supabase record. To send a Firebase verification email, use Firebase Console or Admin SDK.

### Resetting User Password

Password reset should be handled through Firebase Auth. To manually reset a password:

1. **Firebase Console**: Go to Authentication > Users, find the user, and reset password
2. **Update Supabase**: After Firebase password reset, update the hash in Supabase:

```sql
UPDATE public.user_profiles 
SET password_hash = encode(digest('new_password', 'sha256'), 'hex')
WHERE email = 'user@example.com';
```

## Security Considerations

### Current Implementation (Prototype)

- Password hashing is done client-side using SHA-256
- No salt is used in password hashing
- Password is stored in both Firebase (securely) and Supabase (SHA-256 hash)
- No rate limiting on login attempts
- Minimum password length: 6 characters (Firebase default)

### Production Recommendations

1. **Backend Password Hashing** - Move hashing to a secure backend with bcrypt or Argon2
2. **Remove Duplicate Password Storage** - Consider removing `password_hash` from Supabase and rely solely on Firebase Auth
3. **Rate Limiting** - Implement rate limiting to prevent brute force attacks
4. **Password Complexity** - Enforce strong password requirements
5. **Email Verification** - Make email verification mandatory before full access
6. **Password Reset Flow** - Implement proper password reset functionality
7. **HTTPS Only** - Ensure all traffic is encrypted
8. **Two-Factor Authentication** - Add 2FA for enhanced security
9. **Session Timeout** - Configure Firebase session timeout
10. **CAPTCHA** - Add CAPTCHA to prevent automated attacks
11. **Audit Logging** - Track authentication events in Supabase

## Testing

### Create a Test User

You can create a test user in two ways:

#### Option 1: Sign Up Through the App
1. Run the app
2. Click "Sign Up"
3. Enter test credentials
4. User will be created in both Firebase and Supabase

#### Option 2: Manual Creation (Advanced)

First, create the user in Firebase Auth (via Firebase Console), then:

```sql
INSERT INTO public.user_profiles (
  id, -- Use Firebase UID here
  email,
  password_hash,
  full_name,
  email_verified,
  enabled,
  default_location,
  default_latitude,
  default_longitude,
  preferences
) VALUES (
  'firebase-uid-here', -- Replace with actual Firebase UID
  'test@example.com',
  encode(digest('testpassword123', 'sha256'), 'hex'),
  'Test User',
  TRUE,
  TRUE,
  'Melbourne, Australia',
  -37.8136,
  144.9631,
  '{"theme": "dark", "units": "metric", "notifications": true}'::jsonb
);
```

## Troubleshooting

### "Invalid email or password" error

- Check that the email exists in the `user_profiles` table
- Verify the password is correct
- Check if the account is enabled
- Ensure the user exists in Firebase Auth

### "Your account has been disabled" error

- The account's `enabled` column is set to `false`
- Update the database to enable the account or contact admin

### "Authentication mismatch" error

- Firebase UID doesn't match Supabase user ID
- This indicates data inconsistency between Firebase and Supabase
- Check that the `id` in Supabase matches the Firebase UID

### "Email not verified" warning

- This is just a warning and doesn't prevent login
- User can still access the app
- Shown as a yellow badge in the user profile section

### Firebase configuration error

- Ensure `src/lib/firebaseConfig.js` has valid Firebase credentials
- Check Firebase Console for correct API key and project settings

### RLS policies not working

- Ensure the `set_config` function is created in Supabase
- Check that `app.user_id` is being set correctly after login
- Verify RLS policies are enabled on tables

## File Structure

```
src/
├── lib/
│   ├── firebaseConfig.js      # Firebase configuration
│   ├── authHelpers.js         # Authentication helper functions
│   ├── supabaseClient.js      # Supabase client and database functions
│   └── ...
├── context/
│   └── SupabaseContext.jsx    # User context provider with Firebase listener
├── pages/
│   ├── AuthPage.jsx           # Login/Signup page
│   └── ...
└── App.jsx                     # Main app component
```

## Authentication Functions

### `signUpUser(email, password, fullName)`
Creates user in both Firebase Auth and Supabase

### `signInUser(email, password)`
Validates credentials against Supabase, then authenticates with Firebase

### `signOutUser()`
Signs out from Firebase and clears local storage

### `getAuthToken()`
Returns the current Firebase ID token for API calls

### `onFirebaseAuthStateChanged(callback)`
Listens for Firebase auth state changes

## Next Steps

1. ✅ Configure Firebase with your actual project credentials
2. ✅ Run the schema or migration script in Supabase
3. ✅ Install Firebase SDK (`npm install firebase --legacy-peer-deps`)
4. Test the authentication flow
5. Implement email verification (optional)
6. Add password reset functionality (optional)
7. Enhance security for production deployment
8. Consider removing duplicate password storage for production

## Benefits of This Approach

- **Independent User Management**: Full control over user data in Supabase
- **Secure Token Management**: Firebase handles JWT tokens and session security
- **Custom Fields**: `enabled` and `email_verified` for granular control
- **Scalability**: Firebase Auth scales automatically
- **Flexibility**: Can add custom authentication logic while using Firebase infrastructure

