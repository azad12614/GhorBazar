import {
  createFileRoute,
  Outlet,
  Link,
  useLocation,
} from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  Store,
  ShoppingCart,
  FolderTree,
  ImageIcon,
  Settings,
  UserPlus,
  Wallet,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { requireAdmin } from "@/lib/auth-guards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iamadmin")({
  component: AdminLayout,
  beforeLoad: async ({ context }) => {
    await requireAdmin({ context });
  },
});

const navItems = [
  { to: "/iamadmin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/iamadmin/users", label: "Users", icon: Users },
  { to: "/iamadmin/vendors", label: "Vendors", icon: Store },
  { to: "/iamadmin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/iamadmin/categories", label: "Categories", icon: FolderTree },
  { to: "/iamadmin/banners", label: "Banners", icon: ImageIcon },
  { to: "/iamadmin/payouts", label: "Payouts", icon: Wallet },
  { to: "/iamadmin/settings", label: "Settings", icon: Settings },
  { to: "/iamadmin/requests", label: "Admin Requests", icon: UserPlus },
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Mobile top bar */}
      <div className="fixed top-16 left-0 right-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-2 md:hidden">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="inline-flex items-center justify-center rounded-[--radius] p-2 text-foreground hover:bg-muted"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
        <span className="text-sm font-semibold text-foreground">
          Admin Panel
        </span>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 border-r border-border bg-card pt-16 transition-transform duration-200 md:translate-x-0 md:static md:inset-auto",
          // On mobile, account for the mobile top bar (top-16 + mobile bar height ~44px)
          "top-0 md:pt-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="px-4 py-4 border-b border-border">
            <h2 className="text-lg font-bold text-foreground">Admin Panel</h2>
            <p className="text-xs text-muted-foreground">
              GhorBazar Management
            </p>
          </div>
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = item.exact
                ? location.pathname === item.to ||
                  location.pathname === item.to + "/"
                : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-3 rounded-[--radius] px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0 pt-12 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
}
