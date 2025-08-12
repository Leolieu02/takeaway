-- Database migration to fix existing menu items
-- Run this in your Supabase SQL Editor first

-- Update existing menu_items to have proper default values for new fields
UPDATE menu_items 
SET 
  sizes = COALESCE(sizes, '[]'::jsonb),
  spice_levels = COALESCE(spice_levels, '[]'::jsonb),
  customizations = COALESCE(customizations, '[]'::jsonb),
  drink_options = COALESCE(drink_options, '[]'::jsonb),
  allow_special_requests = COALESCE(allow_special_requests, false)
WHERE 
  sizes IS NULL 
  OR spice_levels IS NULL 
  OR customizations IS NULL
  OR drink_options IS NULL
  OR allow_special_requests IS NULL;

-- Verify the update worked
SELECT 
  id, 
  name,
  sizes,
  spice_levels, 
  customizations,
  drink_options,
  allow_special_requests
FROM menu_items 
LIMIT 5; 