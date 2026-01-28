import { createFileRoute, redirect, Link } from "@tanstack/react-router";

import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
  beforeLoad: async () => {
    const session = await getUser();
    return { session };
  },
  loader: ({ context }) => {
    if (!context.session) {
      redirect({
        to: "/login",
      });
    }
  },
});

function RouteComponent() {
  const { session } = Route.useRouteContext();

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <div className="rounded-lg border border-border bg-card p-8 shadow">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold text-foreground">
            Buyer Dashboard
          </h1>
          <Link
            to="/settings"
            className="h-8 px-4 text-sm font-semibold bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-opacity flex items-center"
          >
            Settings
          </Link>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Name
            </p>
            <p className="text-lg text-foreground">{session?.user.name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Email
            </p>
            <p className="text-lg text-foreground">{session?.user.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Role
            </p>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
              {session?.user.role ?? "buyer"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
