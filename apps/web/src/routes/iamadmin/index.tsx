import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  UserPlus,
  Shield,
  ShoppingCart,
  DollarSign,
  Package,
  FileText,
  TrendingUp,
  Store,
  Clock,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/iamadmin/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data: sessionData } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data;
    },
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["admin-platform-metrics"],
    queryFn: () => client.admin.getPlatformMetrics(),
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ["admin-recent-activity"],
    queryFn: () => client.admin.getRecentActivity({ limit: 10 }),
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ["admin-requests", "pending"],
    queryFn: () => client.admin.getAllAdminRequests({ status: "pending" }),
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Platform Overview</h1>
        <p className="text-gray-500">
          Welcome back, {sessionData?.user?.name || "Admin"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Buyers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Buyers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {metrics?.users.buyers || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Registered buyers
            </p>
          </CardContent>
        </Card>

        {/* Vendors */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vendors</CardTitle>
            <Store className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {metrics?.users.vendors || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Registered vendors
            </p>
          </CardContent>
        </Card>

        {/* Total Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {metrics?.orders.total || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              All time orders
            </p>
          </CardContent>
        </Card>

        {/* Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                ৳{Number(metrics?.revenue.total || 0).toLocaleString()}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              From {metrics?.revenue.paidOrders || 0} paid orders
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Active Products */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {metrics?.products.active || 0}
                <span className="text-sm font-normal text-gray-500 ml-1">
                  / {metrics?.products.total || 0}
                </span>
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Active / Total products
            </p>
          </CardContent>
        </Card>

        {/* Pending Documents */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Verifications
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {metrics?.pendingDocuments || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Vendor documents awaiting review
            </p>
          </CardContent>
        </Card>

        {/* Admin Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Admin Requests
            </CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {pendingRequests?.length || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Pending admin requests
            </p>
          </CardContent>
        </Card>

        {/* Admins */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Admins</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {metrics?.users.admins || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Total admin users
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Order Status Breakdown + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Order Status Breakdown
            </CardTitle>
            <CardDescription>Current distribution of orders</CardDescription>
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(metrics?.orders.byStatus || {}).map(
                  ([status, count]) => (
                    <div
                      key={status}
                      className="flex items-center justify-between py-1"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            status === "delivered"
                              ? "default"
                              : status === "cancelled" || status === "failed"
                                ? "destructive"
                                : "secondary"
                          }
                          className="text-xs"
                        >
                          {status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <span className="font-semibold">{count as number}</span>
                    </div>
                  ),
                )}
                {Object.keys(metrics?.orders.byStatus || {}).length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No orders yet
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest admin actions</CardDescription>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {recentActivity.map(
                  (activity: {
                    id: string;
                    actionType: string;
                    description?: string | null;
                    admin?: { name: string } | null;
                    createdAt: Date;
                  }) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 py-2 border-b last:border-0"
                    >
                      <div className="shrink-0 mt-0.5">
                        <Badge variant="outline" className="text-[10px]">
                          {activity.actionType.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 truncate">
                          {activity.description}
                        </p>
                        <p className="text-xs text-gray-400">
                          by {activity.admin?.name || "Unknown"} &middot;{" "}
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No activity yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
