import type { Context as HonoContext } from "hono";

import { auth } from "@GhorBazar/auth";
import { getUserWithVendorProfile } from "@GhorBazar/db";

export interface CreateContextOptions {
  context: HonoContext;
}

export async function createContext({ context }: CreateContextOptions) {
  const session = await auth.api.getSession({
    headers: context.req.raw.headers,
  });

  // If user is authenticated, fetch their full data including role and vendor profile
  let enhancedSession = session;
  let vendorProfile = null;

  if (session?.user?.id) {
    // Fetch full user data with vendor profile (if exists)
    const userData = await getUserWithVendorProfile(session.user.id);

    if (userData) {
      // Enhance session with role from database
      enhancedSession = {
        ...session,
        user: {
          ...session.user,
          role: userData.role,
        } as typeof session.user & { role: string },
      };

      // Set vendor profile if user is a vendor
      if (userData.role === "vendor") {
        vendorProfile = userData.vendorProfile || null;
      }
    }
  }

  // First X-Forwarded-For entry. A caller may forge it, so it is only a first line of defence.
  const clientIp =
    context.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  return {
    clientIp,
    session: enhancedSession,
    vendorProfile,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
