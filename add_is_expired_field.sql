-- Add is_expired field to batches table
ALTER TABLE batches ADD COLUMN is_expired BOOLEAN DEFAULT FALSE;

-- Update existing records to set is_expired based on expiry date
UPDATE batches 
SET is_expired = expiry_date < CURRENT_DATE;