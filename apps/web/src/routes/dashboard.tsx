import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  Heart,
  ShoppingBag,
  Settings,
  Mail,
  Phone,
  Star,
} from "lucide-react";

import { requireBuyer } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: "My Dashboard | GhorBazar",
      },
      {
        name: "description",
        content:
          "Manage your orders, wishlist, and account settings. Track deliveries and view purchase history.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  beforeLoad: async (opts) => {
    const session = await requireBuyer({ context: opts.context });
    return { session };
  },
});

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  payment_pending: "Payment Pending",
  payment_confirmed: "Confirmed",
  processing: "Processing",
  ready_to_ship: "Ready to Ship",
  shipped: "Shipped",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refund_requested: "Refund Requested",
  refunded: "Refunded",
  failed: "Failed",
};

function getStatusColor(status: string) {
  switch (status) {
    case "pending":
    case "payment_pending":
      return "text-amber-600 bg-amber-50";
    case "payment_confirmed":
    case "processing":
    case "ready_to_ship":
      return "text-blue-600 bg-blue-50";
    case "shipped":
    case "in_transit":
    case "out_for_delivery":
      return "text-indigo-600 bg-indigo-50";
    case "delivered":
      return "text-green-600 bg-green-50";
    case "cancelled":
    case "failed":
      return "text-red-600 bg-red-50";
    default:
      return "text-gray-600 bg-gray-50";
  }
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Safely extracts buyer profile fields — handles both object and array shapes
function getBuyerProfileData(buyerProfile: unknown): {
  phoneNumber?: string;
  profilePicture?: string;
} {
  if (!buyerProfile) return {};
  if (Array.isArray(buyerProfile)) {
    const first = buyerProfile[0] as Record<string, unknown> | undefined;
    return {
      phoneNumber: (first?.phoneNumber as string) ?? undefined,
      profilePicture: (first?.profilePicture as string) ?? undefined,
    };
  }
  const profile = buyerProfile as Record<string, unknown>;
  return {
    phoneNumber: (profile.phoneNumber as string) ?? undefined,
    profilePicture: (profile.profilePicture as string) ?? undefined,
  };
}

// Type for order items in dashboard
interface DashboardOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  createdAt: Date | string;
}

function RouteComponent() {
  const { session } = Route.useRouteContext();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["buyer", "profile"],
    queryFn: async () => {
      return await client.buyer.getProfile();
    },
  });

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["orders", "dashboard"],
    queryFn: async () => {
      return await client.order.getOrders({ page: 1, limit: 3 });
    },
  });

  if (profileLoading) {
    return (
      <div className="container mx-auto p-6 max-w-3xl space-y-6">
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <Skeleton className="h-20" />
          <div className="px-6 pb-6 pt-3">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-36 rounded" />
                <Skeleton className="h-4 w-52 rounded" />
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  const buyerData = getBuyerProfileData(profile?.buyerProfile);
  const displayName = profile?.name ?? session?.user.name;
  const displayEmail = profile?.email ?? session?.user.email;
  const phoneNumber = buyerData.phoneNumber;
  const avatarSrc = buyerData.profilePicture;
  const recentOrders = ordersData?.orders ?? [];
  const totalOrders = ordersData?.pagination?.totalCount ?? 0;

  return (
    <div className="container mx-auto p-6 max-w-3xl space-y-6">
      {/* Profile Hero Card */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="h-20 bg-linear-to-r from-primary/20 via-primary/10 to-primary/5" />
        <div className="px-6 pb-6 -mt-10">
          <div className="flex items-end justify-between">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full ring-4 ring-card bg-muted flex items-center justify-center overflow-hidden shadow-sm">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName ?? "Profile"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-primary">
                  {(displayName ?? "U").charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            {/* Settings */}
            <Link
              to="/settings"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </div>
          {/* Name, role badge, contact info */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">
                {displayName}
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                {session?.user.role ?? "buyer"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {displayEmail}
              </span>
              {phoneNumber && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {phoneNumber}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <Link
          to="/orders"
          className="rounded-xl border border-border bg-card p-5 shadow-sm hover:border-primary/50 hover:shadow-md transition-all flex flex-col gap-3"
        >
          <div className="p-2.5 rounded-lg bg-primary/10 w-fit">
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">My Orders</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {totalOrders} {totalOrders === 1 ? "order" : "orders"} total
            </p>
          </div>
        </Link>

        <Link
          to="/wishlist"
          className="rounded-xl border border-border bg-card p-5 shadow-sm hover:border-red-200 hover:shadow-md transition-all flex flex-col gap-3"
        >
          <div className="p-2.5 rounded-lg bg-red-50 w-fit">
            <Heart className="h-5 w-5 text-red-500 fill-red-500" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Wishlist</p>
            <p className="text-xs text-muted-foreground mt-0.5">Saved items</p>
          </div>
        </Link>

        <Link
          to="/reviews"
          className="rounded-xl border border-border bg-card p-5 shadow-sm hover:border-amber-200 hover:shadow-md transition-all flex flex-col gap-3"
        >
          <div className="p-2.5 rounded-lg bg-amber-50 w-fit">
            <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <p className="font-semibold text-foreground">My Reviews</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Your feedback
            </p>
          </div>
        </Link>

        <Link
          to="/products/all"
          search={{
            page: 1,
            limit: 20,
            sortBy: "createdAt",
            sortOrder: "desc",
          }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all flex flex-col gap-3"
        >
          <div className="p-2.5 rounded-lg bg-emerald-50 w-fit">
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Browse Shop</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Discover products
            </p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex justify-between items-center px-5 pt-5 pb-3">
          <h2 className="text-base font-semibold text-foreground">
            Recent Orders
          </h2>
          <Link to="/orders" className="text-xs text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="px-5 pb-5">
          {ordersLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 rounded-lg" />
              <Skeleton className="h-14 rounded-lg" />
              <Skeleton className="h-14 rounded-lg" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No orders yet</p>
              <Link
                to="/products/all"
                search={{
                  page: 1,
                  limit: 20,
                  sortBy: "createdAt",
                  sortOrder: "desc",
                }}
              >
                <Button variant="outline" size="sm" className="mt-3">
                  Start Shopping
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-1">
              {(recentOrders as unknown as DashboardOrder[]).map((order) => (
                <Link
                  key={order.id}
                  to="/orders/$orderId"
                  params={{ orderId: order.id }}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                    >
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      ৳{parseFloat(order.total).toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
