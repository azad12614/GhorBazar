-- Drop Supabase Auth-specific policies for User_Profile
DROP POLICY IF EXISTS "Users can upload own profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own profile pictures" ON storage.objects;

-- Service role bypasses RLS, so these are primarily for documentation
CREATE POLICY "Service role can manage User_Profile"
ON storage.objects FOR ALL
TO service_role
USING (bucket_id = 'User_Profile')
WITH CHECK (bucket_id = 'User_Profile');

-- Allow authenticated requests
CREATE POLICY "Authenticated users can manage User_Profile"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'User_Profile')
WITH CHECK (bucket_id = 'User_Profile');
