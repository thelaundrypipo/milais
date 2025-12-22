-- Add featured field to chick_breeds table
ALTER TABLE chick_breeds ADD COLUMN featured BOOLEAN DEFAULT FALSE;

-- Set the first 3 breeds as featured (you can adjust this query based on your needs)
UPDATE chick_breeds 
SET featured = TRUE 
WHERE id IN (
  SELECT id 
  FROM chick_breeds 
  ORDER BY created_at ASC 
  LIMIT 3
);

-- Create an index for faster featured breed queries
CREATE INDEX IF NOT EXISTS idx_chick_breeds_featured ON chick_breeds(featured);
