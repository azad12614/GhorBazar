-- Vendor documents become private. The API hands out short-lived signed links.
UPDATE storage.buckets SET public = false WHERE id = 'Vendor_Doc';

-- The API reaches storage with S3 keys, which bypass these policies, and public
-- buckets serve files by URL without them. They only widened access.
DROP POLICY IF EXISTS "Public Access for Banner_Img" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload banner images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update banner images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete banner images" ON storage.objects;
DROP POLICY IF EXISTS "Public Access for User_Profile" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Public Access for Product_Img" ON storage.objects;
DROP POLICY IF EXISTS "Vendors can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Vendors can update own product images" ON storage.objects;
DROP POLICY IF EXISTS "Vendors can delete own product images" ON storage.objects;
DROP POLICY IF EXISTS "Public Access for Vendor_Doc" ON storage.objects;
DROP POLICY IF EXISTS "Vendors can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Vendors can update own documents" ON storage.objects;
DROP POLICY IF EXISTS "Vendors can delete own documents" ON storage.objects;
DROP POLICY IF EXISTS "Public Access for Site_Img" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload site images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update site images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete site images" ON storage.objects;
DROP POLICY IF EXISTS "Service role can manage User_Profile" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can manage User_Profile" ON storage.objects;
