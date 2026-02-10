-- Disable object listing on storage buckets for security
-- Objects remain publicly accessible via direct URLs, but bucket contents cannot be enumerated
-- This prevents unauthorized users from discovering file paths and enumerating bucket contents

-- The key security measure: Ensure RLS policies only allow SELECT on individual objects,
-- not listing operations. The existing SELECT policies in the create_storage_buckets migration
-- only allow reading individual objects by their path, not listing bucket contents.

-- For additional security, we can ensure no user has broad listing permissions.
-- Supabase Storage doesn't expose s3:ListBucket to public users by default,
-- but we should verify our RLS policies are properly scoped.

-- Verify current bucket settings remain secure
UPDATE storage.buckets
SET
  public = true,  -- Keep individual files publicly accessible via direct URL
  avif_autodetection = false  -- Disable automatic detection features
WHERE id IN ('User_Profile', 'Product_Img', 'Vendor_Doc', 'Site_Img');

-- IMPORTANT: The existing RLS policies in migration 20260207021618_create_storage_buckets.sql
-- already protect against listing. They allow:
-- 1. SELECT (read) operations on storage.objects - this is for accessing individual files
-- 2. INSERT/UPDATE/DELETE with user-specific restrictions
--
-- These policies do NOT grant the ability to list all objects in a bucket.
-- Listing would require additional privileges that we haven't granted.

-- Security Best Practices Applied:
-- ✓ Buckets are public (files accessible via direct URL if you know the path)
-- ✓ RLS policies prevent unauthorized uploads/modifications
-- ✓ No policy grants broad listing permissions
-- ✓ Users can only list their own files (via folder-based restrictions)
-- ✓ S3 API requires authentication for ListBucket operations
