-- RLS Policies for admin_request table

-- Policy: Users can insert their own admin requests
CREATE POLICY "Users can insert own admin request"
ON "admin_request"
FOR INSERT
TO authenticated
WITH CHECK (auth.uid()::text = user_id);

-- Policy: Users can view their own admin requests
CREATE POLICY "Users can view own admin request"
ON "admin_request"
FOR SELECT
TO authenticated
USING (auth.uid()::text = user_id);

-- Policy: Admins can view all admin requests
CREATE POLICY "Admins can view all admin requests"
ON "admin_request"
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM "user"
    WHERE "user".id = auth.uid()::text
    AND "user".role = 'admin'
  )
);

-- Policy: Admins can update all admin requests
CREATE POLICY "Admins can update all admin requests"
ON "admin_request"
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM "user"
    WHERE "user".id = auth.uid()::text
    AND "user".role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM "user"
    WHERE "user".id = auth.uid()::text
    AND "user".role = 'admin'
  )
);
