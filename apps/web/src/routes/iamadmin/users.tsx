import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, UserX, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const roleSchema = z.enum(["buyer", "vendor", "admin"]);

export const Route = createFileRoute("/iamadmin/users")({
  component: UsersPage,
});

function UsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [suspendReason, setSuspendReason] = useState("");

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", roleFilter, search, page],
    queryFn: () =>
      client.admin.getAllUsers({
        role: roleSchema.safeParse(roleFilter).data,
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const suspendMutation = useMutation({
    mutationFn: (params: { userId: string; reason: string }) =>
      client.admin.suspendUser(params),
    onSuccess: () => {
      toast.success("User suspended");
      void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setSuspendDialogOpen(false);
      setSelectedUserId(null);
      setSuspendReason("");
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "suspending user")),
  });

  const activateMutation = useMutation({
    mutationFn: (userId: string) => client.admin.activateUser({ userId }),
    onSuccess: () => {
      toast.success("User activated");
      void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "activating user")),
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="mb-6 rounded-xl border border-border bg-card/50 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
                User Management
              </h1>
              <p className="text-sm text-muted-foreground">
                View and manage all platform users
              </p>
            </div>
            <Badge variant="secondary" className="text-xs w-fit">
              {data?.pagination.totalCount || 0} Total
            </Badge>
          </div>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">All Users</CardTitle>
                <CardDescription className="text-xs">
                  {data?.pagination.totalCount || 0} users total
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9 bg-background"
                />
              </div>
              <Select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full sm:w-48 bg-background"
              >
                <option value="">All Roles</option>
                <option value="buyer">Buyers</option>
                <option value="vendor">Vendors</option>
                <option value="admin">Admins</option>
              </Select>
            </div>

            {/* Table */}
            {isLoading ? (
              <div className="space-y-4">
                <div className="rounded-lg border overflow-hidden">
                  <div className="bg-muted/50 p-3 flex gap-4">
                    {["w-32", "w-44", "w-20", "w-20", "w-24", "w-24"].map(
                      (w, i) => (
                        <Skeleton key={i} className={`h-4 ${w}`} />
                      ),
                    )}
                  </div>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="p-3 border-t flex gap-4 items-center"
                    >
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="h-4 w-20" />
                      <div className="flex gap-1 ml-auto">
                        <Skeleton className="h-7 w-20 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="font-semibold min-w-[150px]">
                          Name
                        </TableHead>
                        <TableHead className="font-semibold min-w-[200px]">
                          Email
                        </TableHead>
                        <TableHead className="font-semibold min-w-[100px]">
                          Role
                        </TableHead>
                        <TableHead className="font-semibold min-w-[100px]">
                          Verified
                        </TableHead>
                        <TableHead className="font-semibold min-w-[120px]">
                          Joined
                        </TableHead>
                        <TableHead className="text-right font-semibold min-w-[120px] sticky right-0 bg-muted/50">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.users && data.users.length > 0 ? (
                        data.users.map(
                          (u: {
                            id: string;
                            name: string;
                            email: string;
                            role: string;
                            emailVerified: boolean | null;
                            createdAt: Date;
                            verificationStatus?: string | null;
                          }) => (
                            <TableRow
                              key={u.id}
                              className="hover:bg-muted/30 transition-colors"
                            >
                              <TableCell className="font-medium text-foreground">
                                {u.name}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {u.email}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1.5">
                                  <Badge
                                    variant={
                                      u.role === "admin"
                                        ? "default"
                                        : u.role === "vendor"
                                          ? "secondary"
                                          : "outline"
                                    }
                                  >
                                    {u.role}
                                  </Badge>
                                  {u.role === "vendor" &&
                                    u.verificationStatus === "suspended" && (
                                      <Badge
                                        variant="destructive"
                                        className="text-xs"
                                      >
                                        Suspended
                                      </Badge>
                                    )}
                                </div>
                              </TableCell>
                              <TableCell>
                                {u.emailVerified ? (
                                  <Badge variant="default" className="text-xs">
                                    Verified
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs">
                                    Unverified
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {new Date(u.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-right sticky right-0 bg-background">
                                {u.role === "vendor" && (
                                  <div className="flex justify-end gap-1 flex-wrap">
                                    {u.verificationStatus === "suspended" ? (
                                      <Button
                                        variant="ghost"
                                        size="xs"
                                        onClick={() =>
                                          activateMutation.mutate(u.id)
                                        }
                                        disabled={activateMutation.isPending}
                                        className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                      >
                                        <UserCheck className="h-3 w-3 mr-1" />
                                        Unsuspend
                                      </Button>
                                    ) : (
                                      <Button
                                        variant="ghost"
                                        size="xs"
                                        onClick={() => {
                                          setSelectedUserId(u.id);
                                          setSuspendDialogOpen(true);
                                        }}
                                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                      >
                                        <UserX className="h-3 w-3 mr-1" />
                                        Suspend
                                      </Button>
                                    )}
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          ),
                        )
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="text-center py-8 text-muted-foreground"
                          >
                            No users found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {data?.pagination && data.pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">
                      Page {data.pagination.currentPage} of{" "}
                      {data.pagination.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => p + 1)}
                        disabled={page >= data.pagination.totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Suspend Dialog */}
        <Dialog open={suspendDialogOpen} onOpenChange={setSuspendDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Suspend User</DialogTitle>
              <DialogDescription>
                Provide a reason for suspending this user.
              </DialogDescription>
            </DialogHeader>
            <div className="px-6 py-5">
              <Textarea
                placeholder="Reason for suspension (min 10 characters)..."
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSuspendDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (selectedUserId) {
                    suspendMutation.mutate({
                      userId: selectedUserId,
                      reason: suspendReason,
                    });
                  }
                }}
                disabled={
                  suspendReason.length < 10 || suspendMutation.isPending
                }
              >
                {suspendMutation.isPending ? "Suspending..." : "Suspend User"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
