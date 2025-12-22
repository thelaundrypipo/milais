-- Check what's in the featured_chick_breeds table
SELECT 
  fcb.id as featured_id,
  fcb.chick_breed_id,
  fcb.display_order,
  fcb.created_at,
  cb.name as breed_name
FROM featured_chick_breeds fcb
LEFT JOIN chick_breeds cb ON fcb.chick_breed_id = cb.id
ORDER BY fcb.display_order;

-- Check total count
SELECT COUNT(*) as total_featured_breeds FROM featured_chick_breeds;

-- Check all breeds and their potential featured status
SELECT 
  cb.id,
  cb.name,
  cb.price,
  CASE 
    WHEN fcb.chick_breed_id IS NOT NULL THEN true 
    ELSE false 
  END as is_featured,
  fcb.display_order
FROM chick_breeds cb
LEFT JOIN featured_chick_breeds fcb ON cb.id = fcb.chick_breed_id
ORDER BY cb.name;
