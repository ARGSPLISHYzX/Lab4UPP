-- Add phone and 2fa_secret fields to users table
ALTER TABLE users ADD COLUMN phone TEXT;
ALTER TABLE users ADD COLUMN "2fa_secret" TEXT;