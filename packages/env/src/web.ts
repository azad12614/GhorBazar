import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

// Types for the values Vite injects. This extends Vite's own declaration,
// which only an interface can do.
declare global {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface ImportMetaEnv {
    readonly VITE_SERVER_URL?: string;
    readonly VITE_WEB_URL?: string;
  }
}

// Handle both SSR (process.env) and client-side (import.meta.env)
const getRuntimeEnv = (): Record<string, string | undefined> => {
  if ("window" in globalThis) {
    // Vite replaces each of these expressions at build time, so spell them out.
    return {
      VITE_SERVER_URL: import.meta.env.VITE_SERVER_URL,
      VITE_WEB_URL: import.meta.env.VITE_WEB_URL,
    };
  }
  return process.env;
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
