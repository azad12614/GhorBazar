import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

import UserMenu from "./user-menu";

export default function Header() {
  const { data: session } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      return await authClient.getSession();
    },
  });

  const userRole = session?.data?.user?.role;

  // Determine dashboard link based on role
  const dashboardLink =
    userRole === "vendor"
      ? "/vendor/dashboard"
      : userRole === "admin"
        ? "/" // Admin dashboard route needs to be created
        : "/dashboard";

  const links = [
    { to: "/" as const, label: "Home" },
    ...(session?.data?.user
      ? [{ to: dashboardLink, label: "Dashboard" }]
      : []),
  ];

  return (
    <div>
      <div className="flex flex-row items-center justify-between px-2 py-1">
        <nav className="flex gap-4 text-lg">
          {links.map(({ to, label }) => {
            return (
              <Link key={to} to={to}>
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <UserMenu />
        </div>
      </div>
      <hr />
    </div>
  );
}
