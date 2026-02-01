import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { requireBuyer } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
  beforeLoad: async () => {
    const session = await requireBuyer();
    return { session };
  },
});

function RouteComponent() {
  const { session } = Route.useRouteContext();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["buyer", "profile"],
    queryFn: async () => {
      return await client.buyer.getProfile();
    },
  });

  if (isLoading) {
    return <div className="container mx-auto p-6">Loading profile...</div>;
  }

  // Display profile data (or fallback to session if profile missing)
  const displayName = profile?.name ?? session?.user.name;
  const displayEmail = profile?.email ?? session?.user.email;
  const phoneNumber = profile?.buyerProfile?.phoneNumber;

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
            <p className="text-lg text-foreground">{displayName}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Email
            </p>
            <p className="text-lg text-foreground">{displayEmail}</p>
          </div>
          {phoneNumber && (
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">
                Phone
              </p>
              <p className="text-lg text-foreground">{phoneNumber}</p>
            </div>
          )}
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
