import type { AppRouterClient } from "@GhorBazar/api/routers/index";

import { env } from "@GhorBazar/env/web";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createORPCReactQueryUtils } from "@orpc/react-query";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      toast.error(getErrorMessage(error, "loading data"), {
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
  url: `${String(env.VITE_SERVER_URL)}/rpc`,
  fetch: (url, options) => {
    return fetch(url, {
      ...options,
      credentials: "include",
    });
  },
});

export const client = createORPCClient<AppRouterClient>(link);

export const orpc = createORPCReactQueryUtils(client);
