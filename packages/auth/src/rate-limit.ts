/** Fixed-window, in-memory counter. Correct only while one server instance runs. */
export function createRateLimiter(maxHits: number, windowMs: number) {
  const windows = new Map<string, { hits: number; resetAt: number }>();

  setInterval(() => {
    const now = Date.now();
    for (const [key, window] of windows) {
      if (now > window.resetAt) windows.delete(key);
    }
  }, windowMs).unref();

  /** Counts one hit. Returns 0 if allowed, else the milliseconds to wait. */
  return function hit(key: string): number {
    const now = Date.now();
    const window = windows.get(key);

    if (!window || now > window.resetAt) {
      windows.set(key, { hits: 1, resetAt: now + windowMs });
      return 0;
    }
    if (window.hits >= maxHits) return Math.max(window.resetAt - now, 1);

    window.hits += 1;
    return 0;
  };
}
