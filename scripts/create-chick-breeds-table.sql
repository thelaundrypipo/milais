CREATE TABLE IF NOT EXISTS chick_breeds (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  short_description TEXT,
  long_description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  egg_color VARCHAR(50),
  egg_production INTEGER,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE chick_breeds ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to read their own data (if applicable, or all public data)
CREATE POLICY "Allow authenticated users to view chick breeds" ON chick_breeds
FOR SELECT USING (auth.role() = 'authenticated');

-- Policy for authenticated users to insert data (e.g., admins adding new breeds)
CREATE POLICY "Allow authenticated users to insert chick breeds" ON chick_breeds
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Policy for authenticated users to update data (e.g., admins editing breeds)
CREATE POLICY "Allow authenticated users to update chick breeds" ON chick_breeds
FOR UPDATE USING (auth.role() = 'authenticated');

-- Policy for authenticated users to delete data (e.g., admins deleting breeds)
CREATE POLICY "Allow authenticated users to delete chick breeds" ON chick_breeds
FOR DELETE USING (auth.role() = 'authenticated');

-- Create a trigger to automatically update the updated_at column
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

-- Create an index on the name column for faster lookups
CREATE INDEX IF NOT EXISTS idx_chick_breeds_name ON chick_breeds(name);
