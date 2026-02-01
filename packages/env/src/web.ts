import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

// Handle both SSR (process.env) and client-side (import.meta.env)
const getRuntimeEnv = (): Record<string, string | undefined> => {
  if (typeof window !== "undefined") {
    // Client-side: use import.meta.env
    return (import.meta as ImportMeta & { env: Record<string, string> }).env;
  }
  // Server-side (SSR): use process.env
  return process.env as Record<string, string | undefined>;
};

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_SERVER_URL: z.url(),
    VITE_WEB_URL: z.url(),
  },
  runtimeEnv: getRuntimeEnv(),
  emptyStringAsUndefined: true,
});
