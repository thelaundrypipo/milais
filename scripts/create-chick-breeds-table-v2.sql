-- This script is for updating the chick_breeds table schema
-- It adds JSONB columns for breed_info, care_info, and environment_info
-- and removes the individual boolean/string/number columns that are now part of these JSONB objects.

-- Drop the existing table if it exists
DROP TABLE IF EXISTS chick_breeds CASCADE;

-- Create the updated chick_breeds table with JSONB fields
CREATE TABLE chick_breeds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    price VARCHAR(50) NOT NULL, -- Changed to VARCHAR to handle currency formatting
    image TEXT,
    short_description TEXT,
    long_description TEXT,
    breed_info JSONB DEFAULT '{}',
    care_info JSONB DEFAULT '{}',
    environment_info JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_chick_breeds_name ON chick_breeds(name);
CREATE INDEX idx_chick_breeds_price ON chick_breeds(price);

-- Update existing data to migrate old columns into new JSONB columns
-- This is a placeholder for actual data migration logic.
-- In a real scenario, you would write specific UPDATE statements
-- to transform existing data into the new JSONB structure.
-- For example:
-- UPDATE chick_breeds
-- SET
--    breed_info = jsonb_build_object(
--        'coldHardy', coldHardy,
--        'heatTolerant', heatTolerant,
--        'featheredLegs', featheredLegs,
--        'crest', crest,
--        'eggColor', eggColor,
--        'eggSize', eggSize,
--        'eggProduction', eggProduction,
--        'temperament', temperament,
--        'specialCharacteristics', specialCharacteristics,
--        'breedType', breedType,
--        'origin', origin,
--        'averageWeight', averageWeight,
--        'lifespan', lifespan
--    )
-- WHERE coldHardy IS NOT NULL OR heatTolerant IS NOT NULL; -- etc.

-- Recreate the trigger and function for updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_chick_breeds_updated_at 
    BEFORE UPDATE ON chick_breeds 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Optional: Add indexes for JSONB columns if you plan to query frequently on their contents
-- CREATE INDEX idx_chick_breeds_breed_info ON chick_breeds USING GIN (breed_info);
-- CREATE INDEX idx_chick_breeds_care_info ON chick_breeds USING GIN (care_info);
-- CREATE INDEX idx_chick_breeds_environment_info ON chick_breeds USING GIN (environment_info);
