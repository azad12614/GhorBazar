import type { QueryClient } from "@tanstack/react-query";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import type { orpc } from "@/utils/orpc";

import { Toaster } from "@/components/ui/sonner";
import { getSessionForContext } from "@/functions/get-user";

import Header from "../components/layout/header";
import appCss from "../index.css?url";
export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
  session?: unknown;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  beforeLoad: async () => {
    // Fetch session on the server during SSR (forwards cookies via request headers).
    // On the client this still works because cookies are sent automatically.
    const session = await getSessionForContext();
    return { session };
  },
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "GhorBazar - Your Trusted Building Materials Marketplace",
      },
      {
        name: "description",
        content:
          "Shop quality building materials online at GhorBazar. Find cement, bricks, steel, paint, tiles, and more from verified vendors across Bangladesh.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),

  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Header />
        <main className="pt-16 md:pt-28">
          <Outlet />
        </main>
        <Toaster richColors expand visibleToasts={5} position="bottom-right" />
        <TanStackRouterDevtools position="bottom-left" />
        <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
        <Scripts />
      </body>
    </html>
  );
}
