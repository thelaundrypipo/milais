-- Clear all featured breeds
DELETE FROM featured_chick_breeds;

-- Reset and add first 3 breeds as featured (if they exist)
WITH first_three_breeds AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as rn
  FROM chick_breeds
  ORDER BY created_at ASC
  LIMIT 3
)
INSERT INTO featured_chick_breeds (chick_breed_id, display_order)
SELECT id, rn
FROM first_three_breeds;

-- Verify the results
SELECT 
  fcb.id,
  fcb.chick_breed_id,
  fcb.display_order,
  cb.name as breed_name
FROM featured_chick_breeds fcb
JOIN chick_breeds cb ON fcb.chick_breed_id = cb.id
ORDER BY fcb.display_order;
