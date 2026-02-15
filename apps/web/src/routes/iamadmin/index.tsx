import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  UserPlus,
  ShoppingCart,
  DollarSign,
  Package,
  TrendingUp,
  Clock,
  FileText,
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
    <div className="p-6 max-w-7xl mx-auto min-h-screen bg-background text-foreground">
      {/* Header Section */}
      <div className="mb-8 rounded-2xl border border-border bg-card/70 p-6 shadow-sm backdrop-blur">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Platform Overview
            </h1>
            <p className="text-muted-foreground text-base">
              Welcome back,{" "}
              <span className="font-semibold text-primary">
                {sessionData?.user?.name || "Admin"}
              </span>
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            <div className="rounded-xl border border-border bg-background/70 px-4 py-3">
              <p className="text-xs text-muted-foreground">Pending Reviews</p>
              <p className="text-lg font-semibold text-foreground">
                {metrics?.pendingDocuments || 0}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/70 px-4 py-3">
              <p className="text-xs text-muted-foreground">Admin Requests</p>
              <p className="text-lg font-semibold text-foreground">
                {pendingRequests?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/70 px-4 py-3">
              <p className="text-xs text-muted-foreground">Active Products</p>
              <p className="text-lg font-semibold text-foreground">
                {metrics?.products?.active || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {/* Buyers Card */}
        <Card className="border-border bg-card shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              Buyers
            </CardTitle>
            <div className="bg-primary/10 p-2 rounded-lg">
              <Users className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="space-y-1">
                <div className="text-2xl font-bold text-foreground">
                  {metrics?.users?.buyers || 0}
                </div>
                <p className="text-sm text-muted-foreground">
                  Registered buyers
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendors Card */}
        <Card className="border-border bg-card shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              Vendors
            </CardTitle>
            <div className="bg-secondary/20 p-2 rounded-lg">
              <Package className="h-5 w-5 text-secondary-foreground" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="space-y-1">
                <div className="text-2xl font-bold text-foreground">
                  {metrics?.users?.vendors || 0}
                </div>
                <p className="text-sm text-muted-foreground">
                  Registered vendors
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Total Orders Card */}
        <Card className="border-border bg-card shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              Total Orders
            </CardTitle>
            <div className="bg-accent/10 p-2 rounded-lg">
              <ShoppingCart className="h-5 w-5 text-accent" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="space-y-1">
                <div className="text-2xl font-bold text-foreground">
                  {metrics?.orders?.total || 0}
                </div>
                <p className="text-sm text-muted-foreground">All time orders</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue Card */}
        <Card className="border-border bg-card shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              Gross Revenue
            </CardTitle>
            <div className="bg-primary/10 p-2 rounded-lg">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="space-y-1">
                <div className="text-2xl font-bold text-price">
                  ৳{Number(metrics?.revenue?.total || 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">
                  Incl. shipping, {metrics?.revenue?.paidOrders || 0} paid
                  orders
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Section */}
      <div className="space-y-6 mb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">
            Platform Details
          </h2>
          <p className="text-sm text-muted-foreground">Updated in real-time</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Products Card */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metricsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-16" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-primary/5 border border-primary/10 p-3 text-center">
                      <div className="text-2xl font-bold text-primary">
                        {metrics?.products?.active || 0}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Active
                      </p>
                    </div>
                    <div className="rounded-lg bg-muted/50 border border-border p-3 text-center">
                      <div className="text-2xl font-bold text-foreground">
                        {metrics?.products?.total || 0}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Total
                      </p>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${((metrics?.products?.active || 0) / (metrics?.products?.total || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Documents Card */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Pending Verifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metricsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-16" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-destructive/10 text-destructive text-2xl font-bold px-3 py-1 rounded-lg border-l-4 border-destructive">
                      {metrics?.pendingDocuments || 0}
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Needs Review
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Vendor documents awaiting review
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Admin Requests Card */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-muted-foreground" />
                Admin Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metricsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-16" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-foreground">
                      {pendingRequests?.length || 0}
                    </div>
                    <Badge
                      variant={
                        pendingRequests && pendingRequests.length > 0
                          ? "default"
                          : "secondary"
                      }
                      className="text-xs"
                    >
                      Pending
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Admin access requests
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delivered Orders Card */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                Delivered Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metricsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-16" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-foreground">
                      {metrics?.orders?.byStatus?.find(
                        (s: { status: string; count: number }) =>
                          s.status === "delivered",
                      )?.count || 0}
                    </div>
                    <Badge variant="default" className="text-xs">
                      Completed
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Successfully delivered orders
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Order Status Breakdown + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Breakdown */}
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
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
                {(metrics?.orders?.byStatus || []).map(
                  (entry: { status: string; count: number }) => (
                    <div
                      key={entry.status}
                      className="flex items-center justify-between py-1"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            entry.status === "delivered"
                              ? "default"
                              : entry.status === "cancelled" ||
                                  entry.status === "failed"
                                ? "destructive"
                                : "secondary"
                          }
                          className="text-xs"
                        >
                          {entry.status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <span className="font-semibold text-foreground">
                        {entry.count}
                      </span>
                    </div>
                  ),
                )}
                {(metrics?.orders?.byStatus || []).length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    No orders yet
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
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
                      className="flex items-start gap-3 py-2 border-b border-border last:border-0"
                    >
                      <div className="shrink-0 mt-0.5">
                        <Badge variant="outline" className="text-[10px]">
                          {activity.actionType.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">
                          {activity.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          by {activity.admin?.name || "Unknown"} &middot;{" "}
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Clock className="h-5 w-5 mb-2" />
                <p className="text-sm">No activity yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
