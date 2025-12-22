-- Create a public bucket for images (run once in Supabase SQL editor)
select storage.create_bucket('chick-images', public => true);

-- If you later want stricter control, you can keep the bucket private and serve signed URLs instead.

-- Example policies if you want authenticated users to upload directly from the browser in the future:
-- These are optional because our server route uses the service role key, which bypasses RLS [Storage Access Control Docs].
-- Enable RLS on storage.objects if not already enabled
alter table storage.objects enable row level security;

-- Allow authenticated users to SELECT (download) objects from this bucket
create policy "Auth can read chick-images"
on storage.objects
for select
to authenticated
using (bucket_id = 'chick-images');

-- Allow authenticated users to INSERT (upload) into this bucket
create policy "Auth can upload chick-images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'chick-images');

-- For upserts (overwrite), you also need UPDATE/SELECT:
create policy "Auth can update their chick-images"
on storage.objects
for update
to authenticated
using (bucket_id = 'chick-images')
with check (bucket_id = 'chick-images');
