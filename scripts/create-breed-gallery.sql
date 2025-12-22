CREATE TABLE IF NOT EXISTS breed_gallery (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  breed_id UUID REFERENCES chick_breeds(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  is_representative BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_breed_gallery_breed_id ON breed_gallery(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_gallery_representative ON breed_gallery(breed_id, is_representative);
CREATE INDEX IF NOT EXISTS idx_breed_gallery_sort ON breed_gallery(breed_id, sort_order);

-- Enable RLS
ALTER TABLE breed_gallery ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access to breed gallery" ON breed_gallery
  FOR SELECT USING (true);

-- Create policies for authenticated users (admin operations)
CREATE POLICY "Allow all operations for service role" ON breed_gallery
  FOR ALL USING (true);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_breed_gallery_updated_at 
  BEFORE UPDATE ON breed_gallery 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
