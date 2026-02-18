import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle,
  ExternalLink,
  Eye,
  FileText,
  Search,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/utils/error";
import { client } from "@/utils/orpc";

export const Route = createFileRoute("/iamadmin/vendors")({
  component: VendorsPage,
});

function VendorsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectDocId, setRejectDocId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-vendors", statusFilter, search, page],
    queryFn: () =>
      client.admin.getAllVendors({
        verificationStatus: statusFilter || undefined,
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const { data: vendorDetail, isLoading: detailLoading } = useQuery({
    queryKey: ["admin-vendor-detail", selectedVendorId],
    queryFn: () =>
      client.admin.getVendorDetail({ vendorUserId: selectedVendorId! }),
    enabled: !!selectedVendorId && detailDialogOpen,
  });

  const approveDocMutation = useMutation({
    mutationFn: (documentId: string) =>
      client.admin.approveVendorDocument({ documentId }),
    onSuccess: () => {
      toast.success("Document approved");
      void queryClient.invalidateQueries({ queryKey: ["admin-vendor-detail"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-vendors"] });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "approving document")),
  });

  const rejectDocMutation = useMutation({
    mutationFn: (params: { documentId: string; reason: string }) =>
      client.admin.rejectVendorDocument(params),
    onSuccess: () => {
      toast.success("Document rejected");
      void queryClient.invalidateQueries({ queryKey: ["admin-vendor-detail"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-vendors"] });
      setRejectDialogOpen(false);
      setRejectDocId(null);
      setRejectReason("");
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "rejecting document")),
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "default" as const;
      case "pending":
        return "secondary" as const;
      case "rejected":
      case "suspended":
        return "destructive" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1">Vendor Management</h1>
        <p className="text-muted-foreground">
          Manage vendors and verify their documents
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Vendors</CardTitle>
          <CardDescription>
            {data?.pagination.totalCount || 0} vendors total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or business..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </Select>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business Name</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.vendors && data.vendors.length > 0 ? (
                      data.vendors.map(
                        (v: {
                          id: string;
                          name: string;
                          email: string;
                          businessName: string;
                          contactPhone: string;
                          verificationStatus: string;
                          createdAt: Date;
                        }) => (
                          <TableRow key={v.id}>
                            <TableCell className="font-medium">
                              {v.businessName}
                            </TableCell>
                            <TableCell>
                              <div>{v.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {v.email}
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">
                              {v.contactPhone}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={getStatusColor(v.verificationStatus)}
                              >
                                {v.verificationStatus}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(v.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => {
                                  setSelectedVendorId(v.id);
                                  setDetailDialogOpen(true);
                                }}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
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
                          No vendors found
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

      {/* Vendor Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
            <DialogDescription>
              Review vendor information and documents
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="space-y-4 px-6 py-5">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : vendorDetail ? (
            <div className="space-y-6 px-6 py-5">
              {/* Vendor Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Business Name
                  </Label>
                  <p className="font-medium">{vendorDetail.businessName}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Owner</Label>
                  <p className="font-medium">{vendorDetail.name}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <p className="text-sm">{vendorDetail.email}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <p className="text-sm">{vendorDetail.contactPhone}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Status
                  </Label>
                  <div>
                    <Badge
                      variant={getStatusColor(vendorDetail.verificationStatus)}
                    >
                      {vendorDetail.verificationStatus}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Products
                  </Label>
                  <p className="font-medium">{vendorDetail.productCount}</p>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Verification Documents
                </h3>
                {vendorDetail.documents && vendorDetail.documents.length > 0 ? (
                  <div className="space-y-3">
                    {vendorDetail.documents.map(
                      (doc: {
                        id: string;
                        documentType: string;
                        documentNumber?: string | null;
                        documentUrl: string;
                        verificationStatus: string;
                        rejectionReason?: string | null;
                      }) => (
                        <div
                          key={doc.id}
                          className="border rounded-lg p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium capitalize">
                                {doc.documentType.replace(/_/g, " ")}
                              </p>
                              {doc.documentNumber && (
                                <p className="text-xs text-muted-foreground">
                                  #{doc.documentNumber}
                                </p>
                              )}
                            </div>
                            <Badge
                              variant={getStatusColor(doc.verificationStatus)}
                            >
                              {doc.verificationStatus}
                            </Badge>
                          </div>

                          <a
                            href={doc.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline flex items-center gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            View Document
                          </a>

                          {doc.rejectionReason && (
                            <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
                              Rejection: {doc.rejectionReason}
                            </p>
                          )}

                          {doc.verificationStatus === "pending" && (
                            <div className="flex gap-2 pt-2">
                              <Button
                                size="sm"
                                onClick={() =>
                                  approveDocMutation.mutate(doc.id)
                                }
                                disabled={approveDocMutation.isPending}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  setRejectDocId(doc.id);
                                  setRejectDialogOpen(true);
                                }}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No documents uploaded yet
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground px-6 py-5">Vendor not found</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Document Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Document</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this document.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            <Textarea
              placeholder="Reason for rejection (min 10 characters)..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (rejectDocId) {
                  rejectDocMutation.mutate({
                    documentId: rejectDocId,
                    reason: rejectReason,
                  });
                }
              }}
              disabled={rejectReason.length < 10 || rejectDocMutation.isPending}
            >
              {rejectDocMutation.isPending ? "Rejecting..." : "Reject Document"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
