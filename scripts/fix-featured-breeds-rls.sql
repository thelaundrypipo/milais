-- Drop existing policies
DROP POLICY IF EXISTS "Allow authenticated users to view featured breeds" ON featured_chick_breeds;
DROP POLICY IF EXISTS "Allow authenticated users to insert featured breeds" ON featured_chick_breeds;
DROP POLICY IF EXISTS "Allow authenticated users to update featured breeds" ON featured_chick_breeds;
DROP POLICY IF EXISTS "Allow authenticated users to delete featured breeds" ON featured_chick_breeds;

-- Create new policies that allow public read access and authenticated write access

-- Policy for public read access (so the website can display featured breeds)
CREATE POLICY "Allow public read access to featured breeds" ON featured_chick_breeds
FOR SELECT USING (true);

-- Policy for authenticated users to insert featured breeds
CREATE POLICY "Allow authenticated users to insert featured breeds" ON featured_chick_breeds
FOR INSERT WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Policy for authenticated users to update featured breeds
CREATE POLICY "Allow authenticated users to update featured breeds" ON featured_chick_breeds
FOR UPDATE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Policy for authenticated users to delete featured breeds
CREATE POLICY "Allow authenticated users to delete featured breeds" ON featured_chick_breeds
FOR DELETE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Also update the chick_breeds table policies to allow public read access
-- This ensures the website can display breed information
DROP POLICY IF EXISTS "Allow authenticated users to view chick breeds" ON chick_breeds;

-- Create public read policy for chick breeds
CREATE POLICY "Allow public read access to chick breeds" ON chick_breeds
FOR SELECT USING (true);

-- Keep the existing authenticated policies for chick_breeds
CREATE POLICY "Allow authenticated users to insert chick breeds" ON chick_breeds
FOR INSERT WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE POLICY "Allow authenticated users to update chick breeds" ON chick_breeds
FOR UPDATE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE POLICY "Allow authenticated users to delete chick breeds" ON chick_breeds
FOR DELETE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
