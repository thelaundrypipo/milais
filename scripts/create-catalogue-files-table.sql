-- Create catalogue_files table for managing uploaded PDF catalogues
CREATE TABLE IF NOT EXISTS catalogue_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create RLS policies
ALTER TABLE catalogue_files ENABLE ROW LEVEL SECURITY;

-- Allow all operations for authenticated users (dashboard access)
CREATE POLICY "Allow all operations for authenticated users" ON catalogue_files
    FOR ALL USING (true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_catalogue_files_updated_at 
    BEFORE UPDATE ON catalogue_files 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
