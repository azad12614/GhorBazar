import { env } from "@GhorBazar/env/web";
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "@GhorBazar/auth";

export const authClient = createAuthClient({
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  baseURL: String(env.VITE_SERVER_URL),
  plugins: [inferAdditionalFields<typeof auth>()],
});
