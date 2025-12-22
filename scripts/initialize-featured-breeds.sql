-- Clear any existing featured breeds first
DELETE FROM featured_chick_breeds;

-- Insert the first 3 breeds as featured (if they exist)
INSERT INTO featured_chick_breeds (chick_breed_id, display_order)
SELECT 
  id,
  ROW_NUMBER() OVER (ORDER BY created_at ASC) as display_order
FROM chick_breeds
ORDER BY created_at ASC
LIMIT 3
ON CONFLICT (chick_breed_id) DO NOTHING;

-- Verify the insertion
SELECT 
  fcb.id,
  fcb.chick_breed_id,
  fcb.display_order,
  cb.name as breed_name
FROM featured_chick_breeds fcb
JOIN chick_breeds cb ON fcb.chick_breed_id = cb.id
ORDER BY fcb.display_order;
