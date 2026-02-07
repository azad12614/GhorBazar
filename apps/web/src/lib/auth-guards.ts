import { redirect } from "@tanstack/react-router";
import { authClient } from "./auth-client";
import { toast } from "sonner";

/**
 * Wait for Better Auth to initialize from localStorage/cookies
 * This implements a proper three-state auth system: loading | authenticated | unauthenticated
 */
async function waitForAuthInitialization(maxWaitMs = 2000) {
  const startTime = Date.now();
  const pollInterval = 50; // Check every 50ms
  let attempts = 0;
  const maxAttempts = maxWaitMs / pollInterval;

  return new Promise<any>((resolve) => {
    const checkSession = async () => {
      attempts++;

      try {
        const { data: session, error } = await authClient.getSession();

        // If we have a session, return immediately
        if (session?.user) {
          console.log(`[Auth] Session authenticated on attempt ${attempts}`);
          resolve(session);
          return;
        }

        // If there's an error, stop trying
        if (error) {
          console.error("[Auth] Session error:", error);
          resolve(null);
          return;
        }

        // If we haven't exceeded max attempts, try again
        const elapsed = Date.now() - startTime;
        if (elapsed < maxWaitMs && attempts < maxAttempts) {
          setTimeout(checkSession, pollInterval);
          return;
        }

        // Timeout reached - no session found
        console.log(
          `[Auth] No session found after ${attempts} attempts (${elapsed}ms)`,
        );
        resolve(null);
      } catch (err) {
        console.error("[Auth] Session check failed:", err);

        // On error, retry if we haven't exceeded attempts
        if (attempts < maxAttempts) {
          setTimeout(checkSession, pollInterval);
        } else {
          resolve(null);
        }
      }
    };

    checkSession();
  });
}

export async function requireAuth({ context }: { context?: any } = {}) {
  // Prefer server-side session from middleware/context if available
  if (context?.session?.data?.user) {
    console.log("[Auth Guard] Using context session");
    return context.session.data;
  }

  // Wait for Better Auth to fully initialize before making auth decisions
  const session = await waitForAuthInitialization();

  // Redirect to login if not authenticated
  if (!session?.user) {
    console.log("[Auth Guard] No session, redirecting to login");
    throw redirect({ to: "/login" });
  }

  console.log("[Auth Guard] Authentication successful");
  return session;
}

export async function requireBuyer({ context }: { context?: any } = {}) {
  const session = await requireAuth({ context });

  const userRole = session.user.role;
  if (userRole !== "buyer") {
    throw redirect({ to: "/vendor/dashboard" });
  }

  return session;
}

export async function requireVendor({ context }: { context?: any } = {}) {
  const session = await requireAuth({ context });

  const userRole = session.user.role;
  if (userRole !== "vendor") {
    throw redirect({ to: "/dashboard" });
  }

  return session;
}

export async function redirectIfAuthenticated({
  context,
}: { context?: any } = {}) {
  // Check context session first
  if (context?.session?.data?.user) {
    const session = context.session.data;
    toast.info("You are already signed in");
    const userRole = session.user.role;

    if (userRole === "vendor") {
      throw redirect({ to: "/vendor/dashboard" });
    } else if (userRole === "admin") {
      throw redirect({ to: "/" }); // Admin dashboard route needs to be created
    } else {
      throw redirect({ to: "/dashboard" });
    }
  }

  // Wait for auth initialization
  const session = await waitForAuthInitialization();

  // If authenticated, redirect to appropriate dashboard
  if (session?.user) {
    toast.info("You are already signed in");
    const userRole = session.user.role;

    if (userRole === "vendor") {
      throw redirect({ to: "/vendor/dashboard" });
    } else if (userRole === "admin") {
      throw redirect({ to: "/" }); // Admin dashboard route needs to be created
    } else {
      throw redirect({ to: "/dashboard" });
    }
  }

  return null;
}
