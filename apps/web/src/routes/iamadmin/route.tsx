import { requireAdmin } from "@/lib/auth-guards";
import { cn } from "@/lib/utils";
import {
  createFileRoute,
  Link,
  Outlet,
  useLocation,
} from "@tanstack/react-router";
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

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
  { to: "/iamadmin/products", label: "Products", icon: Package },
  { to: "/iamadmin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/iamadmin/categories", label: "Categories", icon: FolderTree },
  { to: "/iamadmin/banners", label: "Banners", icon: ImageIcon },
  { to: "/iamadmin/deals", label: "Today's Deals", icon: BadgePercent },
  { to: "/iamadmin/payouts", label: "Payouts", icon: Wallet },
  { to: "/iamadmin/settings", label: "Settings", icon: Settings },
  { to: "/iamadmin/requests", label: "Admin Requests", icon: UserPlus },
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Load collapsed state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("admin-sidebar-collapsed");
    if (saved !== null) {
      setCollapsed(saved === "true");
    }
  }, []);

  // Save collapsed state to localStorage
  const toggleCollapsed = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem("admin-sidebar-collapsed", String(newState));
  };

  return (
    <div className="flex min-h-screen">
      {/* Mobile top bar */}
      <div className="fixed top-16 left-0 right-0 z-40 flex items-center gap-3 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-3 md:hidden shadow-sm">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-foreground hover:bg-muted transition-colors"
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
          "fixed left-0 z-30 border-r border-border bg-card transition-all duration-300 ease-in-out",
          // Height and positioning - account for header (64px mobile, 112px desktop with categories bar)
          "top-16 h-[calc(100vh-4rem)] md:top-28 md:h-[calc(100vh-7rem)]",
          // Width transitions
          collapsed ? "md:w-20" : "md:w-64",
          // Mobile behavior
          sidebarOpen
            ? "translate-x-0 w-64"
            : "-translate-x-full md:translate-x-0",
          // Modern shadow
          "shadow-lg md:shadow-none",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div
            className={cn(
              "px-4 py-5 border-b border-border bg-gradient-to-br from-muted/50 to-muted/20 transition-all duration-300 relative",
              collapsed && "md:px-2",
            )}
          >
            <div
              className={cn(
                "flex items-center gap-3 transition-all duration-300",
                collapsed && "md:justify-center",
              )}
            >
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-md">
                <Store className="h-5 w-5 text-primary-foreground" />
              </div>
              <div
                className={cn(
                  "transition-all duration-300 overflow-hidden",
                  collapsed ? "md:w-0 md:opacity-0" : "w-auto opacity-100",
                )}
              >
                <h2 className="text-base font-bold text-foreground whitespace-nowrap">
                  GhorBazar
                </h2>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  Admin Panel
                </p>
              </div>
            </div>

            {/* Desktop Collapse Toggle Button */}
            <button
              onClick={toggleCollapsed}
              className={cn(
                "hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 items-center justify-center rounded-full border-2 border-border bg-card shadow-md hover:bg-muted transition-all duration-200 hover:scale-110",
                "z-10",
              )}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-3 w-3" />
              ) : (
                <ChevronLeft className="h-3 w-3" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto overflow-x-hidden">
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
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group relative",
                    "hover:shadow-sm",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    collapsed && "md:justify-center md:px-2",
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-transform duration-200",
                      !isActive && "group-hover:scale-110",
                    )}
                  />
                  <span
                    className={cn(
                      "transition-all duration-300 overflow-hidden whitespace-nowrap",
                      collapsed ? "md:w-0 md:opacity-0" : "w-auto opacity-100",
                    )}
                  >
                    {item.label}
                  </span>

                  {/* Tooltip for collapsed state */}
                  {collapsed && (
                    <div className="hidden md:block absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 border border-border">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main
        className={cn(
          "flex-1 min-w-0 transition-all duration-300 bg-background min-h-screen",
          // Account for navbar (64px mobile, 112px desktop) and mobile top bar (~44px)
          "pt-12 md:pt-0",
          // Account for fixed sidebar on desktop
          collapsed ? "md:ml-20" : "md:ml-64",
        )}
      >
        <Outlet />
      </main>
    </div>
  );
}
