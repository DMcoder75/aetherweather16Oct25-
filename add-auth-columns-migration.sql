-- Migration script to add authentication columns to existing user_profiles table
-- Execute this in your Supabase SQL Editor

-- Add password_hash column (required for custom authentication)
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Add email_verified column (default false)
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;

-- Add enabled column (default true)
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS enabled BOOLEAN DEFAULT TRUE;

-- Update existing rows to set default values
UPDATE public.user_profiles 
SET 
  email_verified = COALESCE(email_verified, FALSE),
  enabled = COALESCE(enabled, TRUE)
WHERE email_verified IS NULL OR enabled IS NULL;

-- For existing users without password_hash, set a temporary hash
-- IMPORTANT: These users will need to reset their password or you should set proper hashes
UPDATE public.user_profiles 
SET password_hash = encode(digest('temporary_password_change_me', 'sha256'), 'hex')
WHERE password_hash IS NULL;

-- Now make password_hash NOT NULL
ALTER TABLE public.user_profiles 
ALTER COLUMN password_hash SET NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN public.user_profiles.password_hash IS 'SHA-256 hashed password for custom authentication';
COMMENT ON COLUMN public.user_profiles.email_verified IS 'Whether the user has verified their email address';
COMMENT ON COLUMN public.user_profiles.enabled IS 'Whether the user account is enabled (can be disabled by admin)';

