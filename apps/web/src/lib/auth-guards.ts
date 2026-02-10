import { redirect } from "@tanstack/react-router";
import { authClient } from "./auth-client";
import { toast } from "sonner";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SessionContext = Record<string, any>;

/**
 * Resolve the session from the router context (populated by the root route's
 * beforeLoad via getSessionForContext server function) or fall back to a
 * direct client-side getSession call.
 *
 * The root route already fetches the session during SSR with proper cookie
 * forwarding, so `context.session` will be available for every child route.
 * The client-side fallback is kept as a safety net for edge cases.
 */
async function resolveSession(context?: SessionContext) {
  // 1. Prefer session already in router context (set by root beforeLoad)
  if (context?.session?.user) {
    return context.session;
  }

  // 2. Client-side fallback – cookies are sent automatically by the browser
  try {
    const { data: session } = await authClient.getSession();
    if (session?.user) {
      return session;
    }
  } catch (err) {
    console.warn("[Auth] getSession failed:", err);
  }

  return null;
}

export async function requireAuth({
  context,
}: { context?: SessionContext } = {}) {
  const session = await resolveSession(context);

  if (!session?.user) {
    throw redirect({ to: "/login" });
  }

  return session;
}

export async function requireBuyer({
  context,
}: { context?: SessionContext } = {}) {
  const session = await requireAuth({ context });

  if (!session.user) {
    throw redirect({ to: "/login" });
  }

  const userRole = session.user.role;
  if (userRole !== "buyer") {
    throw redirect({ to: "/vendor/dashboard" });
  }

  return session;
}

export async function requireVendor({
  context,
}: { context?: SessionContext } = {}) {
  const session = await requireAuth({ context });

  if (!session.user) {
    throw redirect({ to: "/login" });
  }

  const userRole = session.user.role;
  if (userRole !== "vendor") {
    throw redirect({ to: "/dashboard" });
  }

  return session;
}

export async function requireAdmin({
  context,
}: { context?: SessionContext } = {}) {
  const session = await requireAuth({ context });

  if (!session.user) {
    throw redirect({ to: "/login" });
  }

  const userRole = session.user.role;
  if (userRole !== "admin") {
    toast.error("You must be an admin to access this page");
    throw redirect({ to: "/dashboard" });
  }

  return session;
}

export async function redirectIfAuthenticated({
  context,
}: { context?: SessionContext } = {}) {
  const session = await resolveSession(context);

  if (session?.user) {
    toast.info("You are already signed in");
    const userRole = session.user.role;

    if (userRole === "vendor") {
      throw redirect({ to: "/vendor/dashboard" });
    } else if (userRole === "admin") {
      throw redirect({ to: "/iamadmin" });
    } else {
      throw redirect({ to: "/dashboard" });
    }
  }

  return null;
}
