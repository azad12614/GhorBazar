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
import { useState } from "react";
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

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed bottom-4 right-4 z-50 md:hidden bg-primary text-primary-foreground rounded-full p-3 shadow-lg"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r pt-16 md:pt-28 transition-transform md:translate-x-0 md:static md:inset-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="px-4 py-4 border-b">
            <h2 className="text-lg font-bold text-gray-900">Admin Panel</h2>
            <p className="text-xs text-gray-500">GhorBazar Management</p>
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
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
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
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
