import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, UserPlus, Shield, Activity, ChevronRight } from "lucide-react";

import { requireAdmin } from "@/lib/auth-guards";
import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/iamadmin/")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    await requireAdmin({ context });
  },
});

function RouteComponent() {
  // Get current session
  const { data: sessionData } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data;
    },
  });

  // Fetch admin list
  const { data: admins, isLoading: adminsLoading } = useQuery({
    queryKey: ["admins"],
    queryFn: async () => {
      const result = await client.admin.getAdminList();
      return result;
    },
  });

  // Fetch pending admin requests count
  const { data: pendingRequests, isLoading: requestsLoading } = useQuery({
    queryKey: ["admin-requests", "pending"],
    queryFn: async () => {
      const result = await client.admin.getAllAdminRequests({
        status: "pending",
      });
      return result;
    },
  });

  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">
          Welcome back, {sessionData?.user?.name || "Admin"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Admins */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Admins</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {adminsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{admins?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Active admin users
            </p>
          </CardContent>
        </Card>

        {/* Pending Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Requests
            </CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {requestsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {pendingRequests?.length || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting review
            </p>
          </CardContent>
        </Card>

        {/* Platform Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Platform Status
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Active</div>
            <p className="text-xs text-muted-foreground mt-1">
              All systems operational
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Manage admin requests and user permissions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Manage Admin Requests */}
          <Link to="/iamadmin/requests" className="block">
            <div className="w-full flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                <span className="font-medium">Manage Admin Requests</span>
              </div>
              <div className="flex items-center gap-2">
                {requestsLoading ? (
                  <Skeleton className="h-5 w-8" />
                ) : pendingRequests && pendingRequests.length > 0 ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    {pendingRequests.length} pending
                  </span>
                ) : null}
                <ChevronRight className="h-4 w-4" />
              </div>
            </div>
          </Link>

          {/* View All Admins */}
          <div className="w-full flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3 opacity-50 cursor-not-allowed">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="font-medium">View All Admins</span>
            </div>
            <ChevronRight className="h-4 w-4" />
          </div>
        </CardContent>
      </Card>

      {/* Current Admins List */}
      <Card>
        <CardHeader>
          <CardTitle>Current Admins</CardTitle>
          <CardDescription>List of all admin users</CardDescription>
        </CardHeader>
        <CardContent>
          {adminsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : admins && admins.length > 0 ? (
            <div className="space-y-3">
              {admins.map(
                (admin: {
                  id: string;
                  name: string | null;
                  email: string;
                  role: string;
                  createdAt: Date;
                }) => (
                  <div
                    key={admin.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <div className="font-medium">{admin.name}</div>
                      <div className="text-sm text-gray-500">{admin.email}</div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ),
              )}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No admins found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
