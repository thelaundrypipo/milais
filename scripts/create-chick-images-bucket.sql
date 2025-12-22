-- Create the chick_images bucket for storing breed images
INSERT INTO storage.buckets (id, name, public) VALUES ('chick_images', 'chick_images', true);

-- Set up policies for the chick_images bucket
-- Allow public read access
CREATE POLICY "Public read access for chick images" ON storage.objects
FOR SELECT USING (bucket_id = 'chick_images');

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload chick images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'chick_images' AND auth.role() = 'authenticated');

-- Allow authenticated users to update their own images
CREATE POLICY "Authenticated users can update chick images" ON storage.objects
FOR UPDATE USING (bucket_id = 'chick_images' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete images
CREATE POLICY "Authenticated users can delete chick images" ON storage.objects
FOR DELETE USING (bucket_id = 'chick_images' AND auth.role() = 'authenticated');
