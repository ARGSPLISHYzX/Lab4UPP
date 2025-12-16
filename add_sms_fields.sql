-- Add sms_code and sms_code_expires_at fields to users table
ALTER TABLE users ADD COLUMN sms_code TEXT;
ALTER TABLE users ADD COLUMN sms_code_expires_at TIMESTAMP;