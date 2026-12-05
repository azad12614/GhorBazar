import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Mail,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

type AdminRequest = {
  id: string;
  userId: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy: string | null;
  reviewedAt: Date | null;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    createdAt: Date;
  };
  reviewer?: {
    id: string;
    name: string | null;
    email: string;
  } | null;
};

const tabSchema = z.enum(["pending", "approved", "rejected", "all"]);

export const Route = createFileRoute("/iamadmin/requests")({
  component: RouteComponent,
});

function RouteComponent() {
  const [selectedTab, setSelectedTab] = useState(tabSchema.parse("pending"));
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AdminRequest | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");

  const queryClient = useQueryClient();

  // Fetch requests
  const { data: requests, isLoading } = useQuery({
    queryKey: ["admin-requests", selectedTab],
    queryFn: async () => {
      const result = await client.admin.getAllAdminRequests({
        status: selectedTab,
      });
      return result;
    },
  });

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const result = await client.admin.approveAdminRequest({
        requestId,
      });
      return result;
    },
    onSuccess: () => {
      toast.success("Admin request approved successfully");
      void queryClient.invalidateQueries({ queryKey: ["admin-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["admins"] });
      setApproveDialogOpen(false);
      setSelectedRequest(null);
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "approving request"));
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: async ({
      requestId,
      reason,
    }: {
      requestId: string;
      reason: string;
    }) => {
      const result = await client.admin.rejectAdminRequest({
        requestId,
        reason,
      });
      return result;
    },
    onSuccess: () => {
      toast.success("Admin request rejected");
      void queryClient.invalidateQueries({ queryKey: ["admin-requests"] });
      setRejectDialogOpen(false);
      setSelectedRequest(null);
      setRejectionReason("");
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "rejecting request"));
    },
  });

  const handleApprove = (request: AdminRequest) => {
    setSelectedRequest(request);
    setApproveDialogOpen(true);
  };

  const handleReject = (request: AdminRequest) => {
    setSelectedRequest(request);
    setRejectDialogOpen(true);
  };

  const confirmApprove = () => {
    if (selectedRequest) {
      approveMutation.mutate(selectedRequest.id);
    }
  };

  const confirmReject = () => {
    if (selectedRequest && rejectionReason.length >= 10) {
      rejectMutation.mutate({
        requestId: selectedRequest.id,
        reason: rejectionReason,
      });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1">Admin Requests</h1>
        <p className="text-muted-foreground">
          Review and manage admin access requests
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Admin Access Requests</CardTitle>
          <CardDescription>
            Approve or reject user requests for admin privileges
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={selectedTab}
            onValueChange={(v) => setSelectedTab(tabSchema.parse(v))}
          >
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="pending">
                Pending
                {requests && selectedTab === "pending" && (
                  <Badge variant="secondary" className="ml-2">
                    {requests.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-48 w-full" />
                  ))}
                </div>
              ) : requests && requests.length > 0 ? (
                requests.map((request: AdminRequest) => (
                  <Card key={request.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                            <User className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">
                              {request.user?.name || "Unknown User"}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              {request.user?.email || "No email"}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <Calendar className="h-3 w-3" />
                              Requested{" "}
                              {new Date(request.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <Badge
                          variant={
                            request.status === "pending"
                              ? "secondary"
                              : request.status === "approved"
                                ? "default"
                                : "destructive"
                          }
                        >
                          {request.status === "pending" && (
                            <Clock className="mr-1 h-3 w-3" />
                          )}
                          {request.status === "approved" && (
                            <CheckCircle className="mr-1 h-3 w-3" />
                          )}
                          {request.status === "rejected" && (
                            <XCircle className="mr-1 h-3 w-3" />
                          )}
                          {request.status.charAt(0).toUpperCase() +
                            request.status.slice(1)}
                        </Badge>
                      </div>

                      <div className="mb-4">
                        <h4 className="text-sm font-semibold mb-2">
                          Reason for Request:
                        </h4>
                        <p className="text-sm text-foreground bg-muted p-4 rounded-lg">
                          {request.reason}
                        </p>
                      </div>

                      {request.status === "rejected" &&
                        request.rejectionReason && (
                          <div className="mb-4">
                            <h4 className="text-sm font-semibold mb-2 text-destructive">
                              Rejection Reason:
                            </h4>
                            <p className="text-sm text-foreground bg-destructive/10 p-4 rounded-lg border border-destructive/20">
                              {request.rejectionReason}
                            </p>
                          </div>
                        )}

                      {request.reviewedBy && request.reviewedAt && (
                        <div className="text-xs text-muted-foreground mb-4">
                          Reviewed by {request.reviewer?.name || "Admin"} on{" "}
                          {new Date(request.reviewedAt).toLocaleDateString()}
                        </div>
                      )}

                      {request.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleApprove(request)}
                            className="flex-1"
                            disabled={approveMutation.isPending}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(request)}
                            variant="destructive"
                            className="flex-1"
                            disabled={rejectMutation.isPending}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    No {selectedTab === "all" ? "" : selectedTab} requests found
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Admin Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this request? The user will be
              granted admin privileges.
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="px-6 py-4">
              <p className="font-semibold">
                {selectedRequest.user?.name || "Unknown User"}
              </p>
              <p className="text-sm text-muted-foreground">
                {selectedRequest.user?.email || "No email"}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setApproveDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmApprove}
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending ? "Approving..." : "Approve Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Admin Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this admin request.
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="px-6 py-4 space-y-4">
              <div>
                <p className="font-semibold">
                  {selectedRequest.user?.name || "Unknown User"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedRequest.user?.email || "No email"}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rejection-reason">
                  Rejection Reason <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="rejection-reason"
                  placeholder="Explain why you're rejecting this request (minimum 10 characters)..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  minLength={10}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  {rejectionReason.length}/500 characters (minimum 10 required)
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setRejectionReason("");
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmReject}
              disabled={rejectionReason.length < 10 || rejectMutation.isPending}
            >
              {rejectMutation.isPending ? "Rejecting..." : "Reject Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
