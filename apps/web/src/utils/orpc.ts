import type { AppRouter } from "@GhorBazar/api/routers/index";
import type { RouterClient } from "@orpc/server";

import { env } from "@GhorBazar/env/web";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      toast.error(`Error: ${error.message}`, {
        action: {
          label: "retry",
          // eslint-disable-next-line @typescript-eslint/unbound-method
          onClick: query.invalidate,
        },
      });
    },
  }),
});

const link = new RPCLink({
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  url: `${String(env.VITE_SERVER_URL)}/rpc`,
  fetch: (url, options) => {
    return fetch(url, {
      ...options,
      credentials: "include",
    });
  },
});

const getORPCClient = () => {
  return createORPCClient(link);
};

export const client: RouterClient<AppRouter> = getORPCClient();

export const orpc = createTanstackQueryUtils(client);
