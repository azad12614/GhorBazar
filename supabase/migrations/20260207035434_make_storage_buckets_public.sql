-- Make storage buckets public so images can be accessed via public URLs
-- This fixes the issue where uploaded images exist but are not visible

UPDATE storage.buckets
SET public = true
WHERE id IN ('User_Profile', 'Product_Img', 'Vendor_Doc', 'Site_Img');
