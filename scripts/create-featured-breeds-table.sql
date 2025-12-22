-- Create featured_chick_breeds table to manage which breeds are featured
CREATE TABLE IF NOT EXISTS featured_chick_breeds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chick_breed_id UUID NOT NULL REFERENCES chick_breeds(id) ON DELETE CASCADE,
  display_order INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(chick_breed_id) -- Ensure each breed can only be featured once
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_featured_chick_breeds_breed_id ON featured_chick_breeds(chick_breed_id);
CREATE INDEX IF NOT EXISTS idx_featured_chick_breeds_display_order ON featured_chick_breeds(display_order);

-- Enable Row Level Security (RLS)
ALTER TABLE featured_chick_breeds ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to read featured breeds
CREATE POLICY "Allow authenticated users to view featured breeds" ON featured_chick_breeds
FOR SELECT USING (auth.role() = 'authenticated');

-- Policy for authenticated users to insert featured breeds
CREATE POLICY "Allow authenticated users to insert featured breeds" ON featured_chick_breeds
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Policy for authenticated users to update featured breeds
CREATE POLICY "Allow authenticated users to update featured breeds" ON featured_chick_breeds
FOR UPDATE USING (auth.role() = 'authenticated');

-- Policy for authenticated users to delete featured breeds
CREATE POLICY "Allow authenticated users to delete featured breeds" ON featured_chick_breeds
FOR DELETE USING (auth.role() = 'authenticated');

-- Create a trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_featured_breeds_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_featured_chick_breeds_updated_at 
    BEFORE UPDATE ON featured_chick_breeds 
    FOR EACH ROW 
    EXECUTE FUNCTION update_featured_breeds_updated_at_column();

-- Insert initial featured breeds (first 3 breeds)
INSERT INTO featured_chick_breeds (chick_breed_id, display_order)
SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC)
FROM chick_breeds
ORDER BY created_at ASC
LIMIT 3
ON CONFLICT (chick_breed_id) DO NOTHING;
