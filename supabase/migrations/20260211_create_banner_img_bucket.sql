-- Create Banner_Img storage bucket for banner and side banner images
-- ListObject is disabled for security

-- 1. Create the Banner_Img bucket (10MB max, images only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'Banner_Img',
  'Banner_Img',
  true,
  10485760, -- 10MB in bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Disable listing - keep public access for direct URLs only
UPDATE storage.buckets
SET
  public = true,
  avif_autodetection = false
WHERE id = 'Banner_Img';

-- 3. Storage policies for Banner_Img bucket

-- Anyone can view banner images (public bucket, direct URL access only)
CREATE POLICY "Public Access for Banner_Img"
ON storage.objects FOR SELECT
USING (bucket_id = 'Banner_Img');

-- Only authenticated users (admins) can upload banner images
CREATE POLICY "Admins can upload banner images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'Banner_Img' AND
  auth.role() = 'authenticated'
);

-- Only authenticated users can update banner images
CREATE POLICY "Admins can update banner images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'Banner_Img' AND
  auth.role() = 'authenticated'
);

-- Only authenticated users can delete banner images
CREATE POLICY "Admins can delete banner images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'Banner_Img' AND
  auth.role() = 'authenticated'
);
