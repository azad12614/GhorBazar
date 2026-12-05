import { expect, setSystemTime, test } from "bun:test";
import { createRateLimiter } from "./rate-limit";

test("blocks after the limit, per key, until the window ends", () => {
  setSystemTime(new Date("2026-01-01T00:00:00Z"));
  const hit = createRateLimiter(2, 1000);

  expect([hit("a"), hit("a")]).toEqual([0, 0]);
  expect(hit("a")).toBe(1000);
  expect(hit("b")).toBe(0);

  setSystemTime(new Date("2026-01-01T00:00:02Z"));
  expect(hit("a")).toBe(0);
  setSystemTime();
});
