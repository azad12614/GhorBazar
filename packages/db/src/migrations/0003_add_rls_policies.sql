-- Enable Row Level Security on all tables
ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "vendor_profile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "buyer_profile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "buyer_address" ENABLE ROW LEVEL SECURITY;

--> statement-breakpoint

-- Drop existing policies if any (to make migration idempotent)
DROP POLICY IF EXISTS "Enable full access for service role" ON "user";
DROP POLICY IF EXISTS "Enable full access for service role" ON "session";
DROP POLICY IF EXISTS "Enable full access for service role" ON "account";
DROP POLICY IF EXISTS "Enable full access for service role" ON "verification";
DROP POLICY IF EXISTS "Enable full access for service role" ON "vendor_profile";
DROP POLICY IF EXISTS "Enable full access for service role" ON "buyer_profile";
DROP POLICY IF EXISTS "Enable full access for service role" ON "buyer_address";

--> statement-breakpoint

-- Create permissive RLS policies for all tables
-- Since Better Auth handles authentication in the backend application layer,
-- and the backend connects with a service/admin connection,
-- we use permissive policies that allow all operations.
-- RLS is enabled for security, but policies allow backend full access.

CREATE POLICY "Enable full access for service role" ON "user"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);

--> statement-breakpoint

CREATE POLICY "Enable full access for service role" ON "session"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);

--> statement-breakpoint

CREATE POLICY "Enable full access for service role" ON "account"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);

--> statement-breakpoint

CREATE POLICY "Enable full access for service role" ON "verification"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);

--> statement-breakpoint

CREATE POLICY "Enable full access for service role" ON "vendor_profile"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);

--> statement-breakpoint

CREATE POLICY "Enable full access for service role" ON "buyer_profile"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);

--> statement-breakpoint

CREATE POLICY "Enable full access for service role" ON "buyer_address"
  FOR ALL
  TO postgres
  USING (true)
  WITH CHECK (true);
