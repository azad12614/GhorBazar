import { ORPCError } from "@orpc/server";
import { createRateLimiter } from "@GhorBazar/auth/rate-limit";
import { o } from "./index";

export function enforceRateLimit(
  hit: ReturnType<typeof createRateLimiter>,
  key: string,
) {
  const waitMs = hit(key);
  if (waitMs === 0) return;

  const minutes = Math.ceil(waitMs / 60_000);
  console.warn(`Rate limit denied a request for key: ${key}`);
  throw new ORPCError("TOO_MANY_REQUESTS", {
    message: `Too many attempts. Please try again in ${minutes} minute${minutes > 1 ? "s" : ""}.`,
  });
}

const hitEmailRequestByIp = createRateLimiter(10, 60 * 60 * 1000);

/** For every endpoint that can send an email to an address the caller chooses. */
export const limitEmailRequests = o.middleware(async ({ context, next }) => {
  enforceRateLimit(hitEmailRequestByIp, `ip:${context.clientIp}`);
  return next();
});
