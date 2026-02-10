import { createServerFn, createMiddleware } from "@tanstack/react-start";

import { authClient } from "@/lib/auth-client";
import { authMiddleware } from "@/middleware/auth";

export const getUser = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => {
    return context.session;
  });

/**
 * A safe version that returns null instead of throwing when unauthenticated.
 * Used by the root route to populate session context for all child routes.
 */
const sessionMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    try {
      const session = await authClient.getSession({
        fetchOptions: {
          headers: request.headers as HeadersInit,
        },
      });
      return next({ context: { sessionData: session?.data ?? null } });
    } catch {
      return next({ context: { sessionData: null } });
    }
  },
);

export const getSessionForContext = createServerFn({ method: "GET" })
  .middleware([sessionMiddleware])
  .handler(({ context }) => {
    return context.sessionData;
  });
