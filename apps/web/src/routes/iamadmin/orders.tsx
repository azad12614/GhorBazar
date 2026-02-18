import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Eye,
  CheckCircle,
  RotateCcw,
  Truck,
  ArrowRight,
  MoreVertical,
} from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/iamadmin/orders")({
  component: OrdersPage,
});

const ORDER_STATUSES = [
  "pending",
  "payment_pending",
  "payment_confirmed",
  "processing",
  "shipped",
  "in_transit",
  "delivered",
  "cancelled",
  "refund_requested",
  "refunded",
  "failed",
];

function formatStatus(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getStatusVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "delivered") return "default";
  if (["cancelled", "failed", "refunded"].includes(status))
    return "destructive";
  if (["pending", "payment_pending"].includes(status)) return "outline";
  return "secondary";
}

function getPaymentStatusVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "completed") return "default";
  if (["failed", "cancelled", "refunded"].includes(status))
    return "destructive";
  if (status === "pending") return "outline";
  return "secondary";
}

function getPaymentMethodColor(method: string): string {
  const colors: Record<string, string> = {
    cod: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    bkash: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20",
    nagad:
      "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
    rocket:
      "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
    card: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    bank_transfer:
      "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  };
  return colors[method] || "bg-muted text-muted-foreground";
}

function getNextStatus(
  currentStatus: string,
  paymentMethod?: string,
  paymentStatus?: string,
): string | null {
  // COD Flow: pending → processing → shipped → in_transit →
  //           payment_pending → payment_confirmed → delivered
  if (paymentMethod === "cod") {
    const codFlow: Record<string, string> = {
      pending: "processing",
      processing: "shipped",
      shipped: "in_transit",
      in_transit: "payment_pending",
      payment_pending: "payment_confirmed",
      payment_confirmed: "delivered",
    };
    return codFlow[currentStatus] || null;
  }

  // Digital Payment Flow: pending → [verify payment] → payment_confirmed →
  //                       processing → shipped → in_transit → delivered
  const digitalFlow: Record<string, string> = {
    pending: "payment_confirmed",
    payment_confirmed: "processing",
    processing: "shipped",
    shipped: "in_transit",
    in_transit: "delivered",
  };

  // For digital payments, can't advance from pending without payment confirmation
  if (currentStatus === "pending" && paymentStatus !== "completed") {
    return null; // Show verify button instead
  }

  return digitalFlow[currentStatus] || null;
}

function getPreviousStatus(
  currentStatus: string,
  paymentMethod?: string,
): string | null {
  // COD Flow reverse
  if (paymentMethod === "cod") {
    const codReverseFlow: Record<string, string> = {
      processing: "pending",
      shipped: "processing",
      in_transit: "shipped",
      payment_pending: "in_transit",
      payment_confirmed: "payment_pending",
      delivered: "payment_confirmed",
    };
    return codReverseFlow[currentStatus] || null;
  }

  // Digital Payment Flow reverse
  const digitalReverseFlow: Record<string, string> = {
    payment_confirmed: "pending",
    processing: "payment_confirmed",
    shipped: "processing",
    in_transit: "shipped",
    delivered: "in_transit",
  };
  return digitalReverseFlow[currentStatus] || null;
}

function OrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  // Status update dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<{
    id: string;
    orderNumber: string;
    status: string;
  } | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");

  // Verify payment dialog state
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [verifyOrderId, setVerifyOrderId] = useState("");
  const [verifyPaymentMethod, setVerifyPaymentMethod] = useState("");
  const [verifyBuyerTransactionId, setVerifyBuyerTransactionId] = useState("");
  const [transactionId, setTransactionId] = useState("");

  // Refund dialog state
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundOrderId, setRefundOrderId] = useState("");
  const [refundOrderNumber, setRefundOrderNumber] = useState("");
  const [refundTransactionId, setRefundTransactionId] = useState("");
  const [refundPayerPhone, setRefundPayerPhone] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", statusFilter, search, page],
    queryFn: () =>
      client.admin.getAdminOrders({
        status: statusFilter || undefined,
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (params: { orderId: string; status: string; notes?: string }) =>
      client.admin.updateOrderStatus(params),
    onSuccess: () => {
      toast.success("Order status updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setStatusDialogOpen(false);
      setSelectedOrder(null);
      setNewStatus("");
      setStatusNotes("");
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "updating order status")),
  });

  const verifyDigitalMutation = useMutation({
    mutationFn: (params: { orderId: string; transactionId: string }) =>
      client.admin.verifyDigitalPayment(params),
    onSuccess: () => {
      toast.success("Payment verified! Order advanced to payment_confirmed");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setVerifyDialogOpen(false);
      setTransactionId("");
      setVerifyBuyerTransactionId("");
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "verifying payment")),
  });

  const processRefundMutation = useMutation({
    mutationFn: (params: {
      orderId: string;
      refundTransactionId: string;
      refundPayerPhone: string;
      reason: string;
    }) => client.admin.processRefund(params),
    onSuccess: (data: { message: string }) => {
      toast.success(data.message || "Refund processed");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setRefundDialogOpen(false);
      setRefundTransactionId("");
      setRefundPayerPhone("");
      setRefundReason("");
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "processing refund")),
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 rounded-xl border border-border bg-card/50 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
                Order Management
              </h1>
              <p className="text-sm text-muted-foreground">
                View and manage all platform orders
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="secondary" className="text-xs">
                {data?.pagination.totalCount || 0} Total
              </Badge>
            </div>
          </div>
        </div>

        {/* Order Flow Info Banner */}
        <div className="mb-6 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/20 p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-blue-500/10 p-1.5 shadow-sm">
              <Truck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Order Processing Flows
              </h3>
              <div className="space-y-2 text-xs text-blue-800 dark:text-blue-200/80 leading-relaxed">
                <div>
                  <strong className="text-blue-900 dark:text-blue-100">
                    COD Orders:
                  </strong>{" "}
                  Fulfillment first, payment on delivery
                  <div className="mt-1 text-[11px] font-mono bg-blue-100/50 dark:bg-blue-950/50 p-2 rounded">
                    Pending → Processing → Shipped → In Transit → Payment
                    Pending → Payment Confirmed → Delivered
                  </div>
                </div>
                <div>
                  <strong className="text-blue-900 dark:text-blue-100">
                    Digital Payments (bKash/Nagad):
                  </strong>{" "}
                  Verify payment first, then fulfill
                  <div className="mt-1 text-[11px] font-mono bg-blue-100/50 dark:bg-blue-950/50 p-2 rounded">
                    Pending → [Verify with Transaction ID] → Payment Confirmed →
                    Processing → Shipped → In Transit → Delivered
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Card className="border-border shadow-md rounded-xl overflow-hidden">
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-lg">All Orders</CardTitle>
                <CardDescription className="text-xs">
                  {data?.pagination.totalCount || 0} orders total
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
                  placeholder="Search by order number or customer..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9 bg-background shadow-sm"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full sm:w-48 bg-background shadow-sm"
              >
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {formatStatus(s)}
                  </option>
                ))}
              </Select>
            </div>

            {/* Table */}
            {isLoading ? (
              <div className="space-y-4">
                {/* Table header skeleton */}
                <div className="rounded-xl border overflow-hidden">
                  <div className="bg-muted/50 p-3 flex gap-4">
                    {[
                      "w-32",
                      "w-40",
                      "w-16",
                      "w-20",
                      "w-28",
                      "w-28",
                      "w-20",
                      "w-12",
                    ].map((w, i) => (
                      <Skeleton key={i} className={`h-4 ${w}`} />
                    ))}
                  </div>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="p-3 border-t flex gap-4 items-center"
                    >
                      <Skeleton className="h-5 w-32 rounded" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                      <Skeleton className="h-4 w-12" />
                      <Skeleton className="h-4 w-20" />
                      <div className="space-y-1">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-14 rounded-full" />
                      </div>
                      <Skeleton className="h-5 w-20 rounded-full" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-8 w-8 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border shadow-sm">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="font-semibold min-w-[140px]">
                          Order #
                        </TableHead>
                        <TableHead className="font-semibold min-w-[180px]">
                          Customer
                        </TableHead>
                        <TableHead className="font-semibold min-w-[80px]">
                          Items
                        </TableHead>
                        <TableHead className="font-semibold min-w-[100px]">
                          Total
                        </TableHead>
                        <TableHead className="font-semibold w-[140px]">
                          Payment
                        </TableHead>
                        <TableHead className="font-semibold w-[150px]">
                          Status
                        </TableHead>
                        <TableHead className="font-semibold min-w-[100px]">
                          Date
                        </TableHead>
                        <TableHead className="text-right font-semibold w-[60px] sticky right-0 bg-muted/50">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.orders && data.orders.length > 0 ? (
                        data.orders.map(
                          (o: {
                            id: string;
                            orderNumber: string;
                            user?: { name: string; email: string } | null;
                            items?: { id: string }[];
                            total: string;
                            status: string;
                            createdAt: Date;
                            payment?: {
                              paymentMethod: string;
                              status: string;
                              transactionId?: string | null;
                            } | null;
                          }) => (
                            <TableRow
                              key={o.id}
                              className="hover:bg-muted/30 transition-colors"
                            >
                              <TableCell className="font-mono text-xs">
                                <div className="bg-muted/50 px-2 py-1 rounded inline-block">
                                  {o.orderNumber}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-sm font-medium text-foreground">
                                  {o.user?.name || "Unknown"}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {o.user?.email}
                                </div>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                <span className="font-medium text-foreground">
                                  {o.items?.length || 0}
                                </span>{" "}
                                items
                              </TableCell>
                              <TableCell className="font-semibold text-foreground">
                                <span className="text-primary">৳</span>
                                {Number(o.total).toLocaleString()}
                              </TableCell>
                              <TableCell className="w-[140px]">
                                {o.payment ? (
                                  <div className="space-y-1.5">
                                    <Badge
                                      variant="outline"
                                      className={`text-xs font-medium ${getPaymentMethodColor(o.payment.paymentMethod)}`}
                                    >
                                      {o.payment.paymentMethod.toUpperCase()}
                                    </Badge>
                                    <Badge
                                      variant={getPaymentStatusVariant(
                                        o.payment.status,
                                      )}
                                      className="text-xs mt-1.5"
                                    >
                                      {o.payment.status}
                                    </Badge>
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground">
                                    N/A
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="w-[150px]">
                                <Badge
                                  variant={getStatusVariant(o.status)}
                                  className="text-xs whitespace-nowrap"
                                >
                                  {formatStatus(o.status)}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                {new Date(o.createdAt).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "2-digit",
                                  },
                                )}
                              </TableCell>
                              <TableCell className="text-right sticky right-0 bg-background">
                                <DropdownMenu>
                                  <DropdownMenuTrigger>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                      <span className="sr-only">Open menu</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent
                                    align="end"
                                    className="w-56"
                                  >
                                    <DropdownMenuGroup>
                                      <DropdownMenuLabel>
                                        Actions
                                      </DropdownMenuLabel>

                                      <Link
                                        to="/iamadmin/orders/$orderId"
                                        params={{ orderId: o.id }}
                                      >
                                        <DropdownMenuItem className="cursor-pointer">
                                          <Eye className="h-4 w-4 mr-2" />
                                          View Details
                                        </DropdownMenuItem>
                                      </Link>

                                      {/* Verify Payment - For digital payments at pending status */}
                                      {o.payment &&
                                        o.payment.paymentMethod !== "cod" &&
                                        o.status === "pending" &&
                                        o.payment.status !== "completed" && (
                                          <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                              onClick={() => {
                                                setVerifyOrderId(o.id);
                                                setVerifyPaymentMethod(
                                                  o.payment!.paymentMethod,
                                                );
                                                setVerifyBuyerTransactionId(
                                                  o.payment!.transactionId ||
                                                    "",
                                                );
                                                setTransactionId("");
                                                setVerifyDialogOpen(true);
                                              }}
                                              className="text-green-600 dark:text-green-400"
                                            >
                                              <CheckCircle className="h-4 w-4 mr-2" />
                                              Verify Payment
                                            </DropdownMenuItem>
                                          </>
                                        )}

                                      {/* Next Step - hidden for terminal statuses */}
                                      {(() => {
                                        const nextStatus = getNextStatus(
                                          o.status,
                                          o.payment?.paymentMethod,
                                          o.payment?.status,
                                        );
                                        return nextStatus &&
                                          o.status !== "delivered" &&
                                          o.status !== "cancelled" &&
                                          o.status !== "refund_requested" &&
                                          o.status !== "refunded" ? (
                                          <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                              onClick={() => {
                                                updateStatusMutation.mutate({
                                                  orderId: o.id,
                                                  status: nextStatus,
                                                  notes: `Advanced to ${formatStatus(nextStatus)}`,
                                                });
                                              }}
                                              disabled={
                                                updateStatusMutation.isPending
                                              }
                                            >
                                              <ArrowRight className="h-4 w-4 mr-2" />
                                              Next: {formatStatus(nextStatus)}
                                            </DropdownMenuItem>
                                          </>
                                        ) : null;
                                      })()}

                                      {/* Revert - hidden for terminal statuses */}
                                      {(() => {
                                        const prevStatus = getPreviousStatus(
                                          o.status,
                                          o.payment?.paymentMethod,
                                        );
                                        return prevStatus &&
                                          o.status !== "pending" &&
                                          o.status !== "cancelled" &&
                                          o.status !== "refund_requested" &&
                                          o.status !== "refunded" &&
                                          o.status !== "delivered" ? (
                                          <DropdownMenuItem
                                            onClick={() => {
                                              updateStatusMutation.mutate({
                                                orderId: o.id,
                                                status: prevStatus,
                                                notes: `Reverted to ${formatStatus(prevStatus)}`,
                                              });
                                            }}
                                            disabled={
                                              updateStatusMutation.isPending
                                            }
                                            className="text-orange-600 dark:text-orange-400"
                                          >
                                            <RotateCcw className="h-4 w-4 mr-2" />
                                            Revert: {formatStatus(prevStatus)}
                                          </DropdownMenuItem>
                                        ) : null;
                                      })()}

                                      {/* Refund */}
                                      {o.payment?.status === "completed" &&
                                        [
                                          "refund_requested",
                                          "cancelled",
                                        ].includes(o.status) && (
                                          <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                              onClick={() => {
                                                setRefundOrderId(o.id);
                                                setRefundOrderNumber(
                                                  o.orderNumber,
                                                );
                                                setRefundTransactionId("");
                                                setRefundPayerPhone("");
                                                setRefundReason("");
                                                setRefundDialogOpen(true);
                                              }}
                                              className="text-destructive"
                                            >
                                              <RotateCcw className="h-4 w-4 mr-2" />
                                              Process Refund
                                            </DropdownMenuItem>
                                          </>
                                        )}
                                    </DropdownMenuGroup>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ),
                        )
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            className="text-center py-8 text-muted-foreground"
                          >
                            No orders found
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

        {/* Update Status Dialog */}
        <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Order Status</DialogTitle>
              <DialogDescription>
                Change the status for order {selectedOrder?.orderNumber}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
              <div className="space-y-1.5">
                <Label>Current Status</Label>
                <Badge
                  variant={getStatusVariant(selectedOrder?.status || "")}
                  className="ml-2"
                >
                  {formatStatus(selectedOrder?.status || "")}
                </Badge>
              </div>
              <div className="space-y-1.5">
                <Label>New Status</Label>
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="">Select status...</option>
                  {ORDER_STATUSES.filter(
                    (s) => s !== selectedOrder?.status,
                  ).map((s) => (
                    <option key={s} value={s}>
                      {formatStatus(s)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Notes (optional)</Label>
                <Textarea
                  placeholder="Add notes about this status change..."
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setStatusDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedOrder) {
                    updateStatusMutation.mutate({
                      orderId: selectedOrder.id,
                      status: newStatus,
                      notes: statusNotes || undefined,
                    });
                  }
                }}
                disabled={!newStatus || updateStatusMutation.isPending}
              >
                {updateStatusMutation.isPending
                  ? "Updating..."
                  : "Update Status"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Verify Digital Payment Dialog */}
        <Dialog open={verifyDialogOpen} onOpenChange={setVerifyDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Verify Digital Payment</DialogTitle>
              <DialogDescription>
                Enter the transaction ID to verify this{" "}
                {verifyPaymentMethod.toUpperCase()} payment
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3 text-sm">
                <p className="text-amber-800 dark:text-amber-200">
                  <strong className="text-amber-900 dark:text-amber-100">
                    Important:
                  </strong>{" "}
                  The transaction ID must match exactly with what the buyer
                  submitted. The system will validate before confirming payment.
                </p>
              </div>

              {/* Show buyer's transaction ID if available */}
              {verifyBuyerTransactionId && (
                <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 p-3 text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                    Buyer&apos;s Transaction ID:
                  </p>
                  <p className="font-mono text-sm text-blue-700 dark:text-blue-300">
                    {verifyBuyerTransactionId}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Transaction ID *</Label>
                <Input
                  type="tel"
                  placeholder="Enter 10-digit transaction ID"
                  value={transactionId}
                  onChange={(e) => {
                    // Only allow digits, max 10 characters
                    const value = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);
                    setTransactionId(value);
                  }}
                  maxLength={10}
                  className="font-mono shadow-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Must match buyer&apos;s submitted 10-digit transaction ID
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setVerifyDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() =>
                  verifyDigitalMutation.mutate({
                    orderId: verifyOrderId,
                    transactionId,
                  })
                }
                disabled={
                  !transactionId.trim() ||
                  transactionId.length !== 10 ||
                  verifyDigitalMutation.isPending
                }
                className="bg-green-600 hover:bg-green-700"
              >
                {verifyDigitalMutation.isPending
                  ? "Verifying..."
                  : "Verify & Confirm Payment"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Process Refund Dialog */}
        <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Process Refund</DialogTitle>
              <DialogDescription>
                Process a refund for order {refundOrderNumber}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
              <div className="space-y-1.5">
                <Label>Refund Transaction ID *</Label>
                <Input
                  placeholder="Enter the refund transaction ID..."
                  value={refundTransactionId}
                  onChange={(e) => setRefundTransactionId(e.target.value)}
                  className="font-mono shadow-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Transaction reference for the return payment
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Payer Phone Number *</Label>
                <Input
                  placeholder="Phone number where money was sent..."
                  value={refundPayerPhone}
                  onChange={(e) => setRefundPayerPhone(e.target.value)}
                  className="font-mono shadow-sm"
                  type="tel"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Account where the refund was sent
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Refund Reason *</Label>
                <Textarea
                  placeholder="Enter reason for the refund..."
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setRefundDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  processRefundMutation.mutate({
                    orderId: refundOrderId,
                    refundTransactionId,
                    refundPayerPhone,
                    reason: refundReason,
                  })
                }
                disabled={
                  !refundTransactionId.trim() ||
                  !refundPayerPhone.trim() ||
                  !refundReason.trim() ||
                  processRefundMutation.isPending
                }
              >
                {processRefundMutation.isPending
                  ? "Processing..."
                  : "Confirm Refund"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
