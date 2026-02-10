-- Create storage buckets for GhorBazar
-- These buckets will persist across database resets

-- 1. User Profile Pictures (15MB max)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'User_Profile',
  'User_Profile',
  true,
  15728640, -- 15MB in bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Product Images (20MB max)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'Product_Img',
  'Product_Img',
  true,
  20971520, -- 20MB in bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 3. Vendor Documents (20MB max, PDFs only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'Vendor_Doc',
  'Vendor_Doc',
  true,
  20971520, -- 20MB in bytes
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- 4. Site Images - Homepage banners (10MB max)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'Site_Img',
  'Site_Img',
  true,
  10485760, -- 10MB in bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for User_Profile bucket
-- Anyone can read/view profile pictures (public bucket)
CREATE POLICY "Public Access for User_Profile"
ON storage.objects FOR SELECT
USING (bucket_id = 'User_Profile');

-- Users can upload to their own folder (user_id/*)
CREATE POLICY "Users can upload own profile pictures"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'User_Profile' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own files
CREATE POLICY "Users can update own profile pictures"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'User_Profile' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own files
CREATE POLICY "Users can delete own profile pictures"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'User_Profile' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for Product_Img bucket
-- Anyone can view product images
CREATE POLICY "Public Access for Product_Img"
ON storage.objects FOR SELECT
USING (bucket_id = 'Product_Img');

-- Authenticated users can upload product images
CREATE POLICY "Vendors can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'Product_Img' AND
  auth.role() = 'authenticated'
);

-- Users can update their own product images
CREATE POLICY "Vendors can update own product images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'Product_Img' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own product images
CREATE POLICY "Vendors can delete own product images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'Product_Img' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for Vendor_Doc bucket
-- Anyone can view vendor documents (for transparency)
CREATE POLICY "Public Access for Vendor_Doc"
ON storage.objects FOR SELECT
USING (bucket_id = 'Vendor_Doc');

-- Authenticated users can upload vendor documents
CREATE POLICY "Vendors can upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'Vendor_Doc' AND
  auth.role() = 'authenticated'
);

-- Users can update their own documents
CREATE POLICY "Vendors can update own documents"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'Vendor_Doc' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own documents
CREATE POLICY "Vendors can delete own documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'Vendor_Doc' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for Site_Img bucket
-- Anyone can view site images
CREATE POLICY "Public Access for Site_Img"
ON storage.objects FOR SELECT
USING (bucket_id = 'Site_Img');

-- Only authenticated users can upload site images (admin/staff)
CREATE POLICY "Admins can upload site images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'Site_Img' AND
  auth.role() = 'authenticated'
);

-- Authenticated users can update site images
CREATE POLICY "Admins can update site images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'Site_Img' AND
  auth.role() = 'authenticated'
);

-- Authenticated users can delete site images
CREATE POLICY "Admins can delete site images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'Site_Img' AND
  auth.role() = 'authenticated'
);
