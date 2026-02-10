import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  CreditCard,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/iamadmin/orders/$orderId")({
  component: OrderDetailPage,
});

const ORDER_STATUSES = [
  "pending",
  "payment_pending",
  "payment_confirmed",
  "processing",
  "ready_to_ship",
  "shipped",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refund_requested",
  "refunded",
  "failed",
];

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
  // COD Flow
  if (paymentMethod === "cod") {
    const codFlow: Record<string, string> = {
      pending: "processing",
      processing: "ready_to_ship",
      ready_to_ship: "shipped",
      shipped: "in_transit",
      in_transit: "out_for_delivery",
      out_for_delivery: "payment_pending",
      payment_pending: "payment_confirmed",
      payment_confirmed: "delivered",
    };
    return codFlow[currentStatus] || null;
  }

  // Digital Payment Flow
  const digitalFlow: Record<string, string> = {
    pending: "payment_confirmed",
    payment_confirmed: "processing",
    processing: "ready_to_ship",
    ready_to_ship: "shipped",
    shipped: "in_transit",
    in_transit: "out_for_delivery",
    out_for_delivery: "delivered",
  };

  if (currentStatus === "pending" && paymentStatus !== "completed") {
    return null;
  }

  return digitalFlow[currentStatus] || null;
}

function getPreviousStatus(
  currentStatus: string,
  paymentMethod?: string,
): string | null {
  if (paymentMethod === "cod") {
    const codReverseFlow: Record<string, string> = {
      processing: "pending",
      ready_to_ship: "processing",
      shipped: "ready_to_ship",
      in_transit: "shipped",
      out_for_delivery: "in_transit",
      payment_pending: "out_for_delivery",
      payment_confirmed: "payment_pending",
      delivered: "payment_confirmed",
    };
    return codReverseFlow[currentStatus] || null;
  }

  const digitalReverseFlow: Record<string, string> = {
    payment_confirmed: "pending",
    processing: "payment_confirmed",
    ready_to_ship: "processing",
    shipped: "ready_to_ship",
    in_transit: "shipped",
    out_for_delivery: "in_transit",
    delivered: "out_for_delivery",
  };
  return digitalReverseFlow[currentStatus] || null;
}

function getNextStatusLabel(nextStatus: string): string {
  const labels: Record<string, string> = {
    processing: "Start Processing",
    ready_to_ship: "Ready to Ship",
    shipped: "Mark as Shipped",
    in_transit: "Mark In Transit",
    out_for_delivery: "Out for Delivery",
    payment_pending: "Payment Pending",
    payment_confirmed: "Confirm Payment",
    delivered: "Mark as Delivered",
  };
  return labels[nextStatus] || "Next Step";
}

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();

  const [newStatus, setNewStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [payerPhone, setPayerPhone] = useState("");
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundTransactionId, setRefundTransactionId] = useState("");
  const [refundPayerPhone, setRefundPayerPhone] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const { data: order, isLoading } = useQuery({
    queryKey: ["admin-order-detail", orderId],
    queryFn: () => client.admin.getAdminOrderDetail({ orderId }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (params: { orderId: string; status: string; notes?: string }) =>
      client.admin.updateOrderStatus(params),
    onSuccess: () => {
      toast.success("Order status updated");
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setStatusDialogOpen(false);
      setNewStatus("");
      setStatusNotes("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const verifyDigitalMutation = useMutation({
    mutationFn: (params: { transactionId: string; payerPhone: string }) =>
      client.admin.verifyDigitalPayment({
        orderId,
        transactionId: params.transactionId,
        payerPhone: params.payerPhone,
      }),
    onSuccess: () => {
      toast.success("Payment verified! Order advanced to payment_confirmed");
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
      setVerifyDialogOpen(false);
      setTransactionId("");
      setPayerPhone("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const processRefundMutation = useMutation({
    mutationFn: (params: {
      refundTransactionId: string;
      refundPayerPhone: string;
      reason: string;
    }) => client.admin.processRefund({ orderId, ...params }),
    onSuccess: (data: { message: string }) => {
      toast.success(data.message || "Refund processed");
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setRefundDialogOpen(false);
      setRefundTransactionId("");
      setRefundPayerPhone("");
      setRefundReason("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-60 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <p className="text-muted-foreground">Order not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        <Link to="/iamadmin/orders">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Button>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 rounded-xl border border-border bg-card/50 p-6 shadow-sm backdrop-blur">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
              {order.orderNumber}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={getStatusVariant(order.status)} className="text-sm">
              {order.status.replace(/_/g, " ")}
            </Badge>

            {/* Verify Payment - For digital payments at pending */}
            {order.payment?.paymentMethod !== "cod" &&
              order.status === "pending" &&
              order.payment?.status !== "completed" && (
                <Button
                  size="sm"
                  className="rounded-md shadow-sm hover:shadow bg-green-600 hover:bg-green-700"
                  onClick={() => setVerifyDialogOpen(true)}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Verify Payment
                </Button>
              )}

            {/* Next Step - hidden for cancelled/refund_requested/refunded */}
            {(() => {
              const nextStatus = getNextStatus(
                order.status,
                order.payment?.paymentMethod,
                order.payment?.status,
              );
              return nextStatus &&
                order.status !== "delivered" &&
                order.status !== "cancelled" &&
                order.status !== "refund_requested" &&
                order.status !== "refunded" ? (
                <Button
                  size="sm"
                  className="rounded-md shadow-sm hover:shadow"
                  onClick={() => {
                    updateStatusMutation.mutate({
                      orderId,
                      status: nextStatus,
                      notes: `Advanced to ${nextStatus.replace(/_/g, " ")}`,
                    });
                  }}
                  disabled={updateStatusMutation.isPending}
                >
                  <ArrowRight className="mr-2 h-4 w-4" />
                  {getNextStatusLabel(nextStatus)}
                </Button>
              ) : null;
            })()}

            {/* Revert - hidden for cancelled/refund_requested/refunded */}
            {(() => {
              const prevStatus = getPreviousStatus(
                order.status,
                order.payment?.paymentMethod,
              );
              return prevStatus &&
                order.status !== "pending" &&
                order.status !== "cancelled" &&
                order.status !== "refund_requested" &&
                order.status !== "refunded" &&
                order.status !== "delivered" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-md shadow-sm hover:shadow text-orange-600"
                  onClick={() => {
                    updateStatusMutation.mutate({
                      orderId,
                      status: prevStatus,
                      notes: `Reverted to ${prevStatus.replace(/_/g, " ")}`,
                    });
                  }}
                  disabled={updateStatusMutation.isPending}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Revert
                </Button>
              ) : null;
            })()}

            {![
              "delivered",
              "cancelled",
              "refund_requested",
              "refunded",
              "failed",
            ].includes(order.status) && (
              <Button
                size="sm"
                variant="outline"
                className="rounded-md shadow-sm hover:shadow"
                onClick={() => setStatusDialogOpen(true)}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Change
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.items?.map(
                    (item: {
                      id: string;
                      productName: string;
                      thumbnailUrl?: string | null;
                      quantity: number;
                      subtotal: string;
                      salePrice?: string | null;
                      unitPrice: string;
                      vendor?: { name: string } | null;
                    }) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 py-3 border-b last:border-0"
                      >
                        {item.thumbnailUrl && (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.productName}
                            className="h-12 w-12 rounded object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {item.productName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Vendor: {item.vendor?.name || "Unknown"} &middot;
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            ৳{Number(item.subtotal).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ৳
                            {Number(
                              item.salePrice || item.unitPrice,
                            ).toLocaleString()}{" "}
                            each
                          </p>
                        </div>
                      </div>
                    ),
                  )}
                </div>

                {/* Totals */}
                <div className="mt-4 pt-4 border-t space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>৳{Number(order.subtotal).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span>৳{Number(order.deliveryFee).toLocaleString()}</span>
                  </div>
                  {Number(order.discount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-primary">
                        -৳{Number(order.discount).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span>৳{Number(order.total).toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  Order Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.tracking && order.tracking.length > 0 ? (
                  <div className="space-y-4">
                    {order.tracking.map(
                      (
                        track: {
                          id: string;
                          status: string;
                          notes?: string | null;
                          createdAt: Date;
                        },
                        i: number,
                      ) => (
                        <div key={track.id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div
                              className={`h-3 w-3 rounded-full ${i === 0 ? "bg-primary" : "bg-muted-foreground/30"}`}
                            />
                            {i < order.tracking.length - 1 && (
                              <div className="w-0.5 flex-1 bg-muted mt-1" />
                            )}
                          </div>
                          <div className="pb-4">
                            <Badge
                              variant={
                                i === 0
                                  ? getStatusVariant(track.status)
                                  : "outline"
                              }
                              className="text-xs"
                            >
                              {track.status.replace(/_/g, " ")}
                            </Badge>
                            {track.notes && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {track.notes}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(track.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No tracking history
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Customer Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <User className="h-4 w-4" />
                  Customer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-medium">{order.user?.name || "Unknown"}</p>
                <p className="text-sm text-muted-foreground">
                  {order.user?.email}
                </p>
              </CardContent>
            </Card>

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-4 w-4" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">{order.deliveryFullName}</p>
                <p>{order.deliveryPhoneNumber}</p>
                <p>{order.deliveryAddressLine1}</p>
                {order.deliveryAddressLine2 && (
                  <p>{order.deliveryAddressLine2}</p>
                )}
                <p>
                  {order.deliveryCity}, {order.deliveryDistrict}
                </p>
                {order.deliveryPostalCode && <p>{order.deliveryPostalCode}</p>}
              </CardContent>
            </Card>

            {/* Payment Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCard className="h-4 w-4" />
                  Payment
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.payment ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Method</span>
                      <Badge
                        variant="outline"
                        className={getPaymentMethodColor(
                          order.payment.paymentMethod,
                        )}
                      >
                        {order.payment.paymentMethod.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <Badge
                        variant={getPaymentStatusVariant(order.payment.status)}
                      >
                        {order.payment.status}
                      </Badge>
                    </div>
                    {order.payment.paymentMethod === "cod" &&
                      order.payment.status !== "completed" &&
                      order.status === "out_for_delivery" && (
                        <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-2">
                          <div className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-200">
                            <AlertCircle className="h-3 w-3 flex-shrink-0" />
                            <span className="font-medium">
                              Payment will be auto-completed
                            </span>
                          </div>
                        </div>
                      )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="font-medium">
                        ৳{Number(order.payment.amount).toLocaleString()}
                      </span>
                    </div>
                    {order.payment.transactionId && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Transaction ID
                        </span>
                        <span className="font-mono text-xs">
                          {order.payment.transactionId}
                        </span>
                      </div>
                    )}
                    {order.payment.verifiedAt && (
                      <div className="flex items-center gap-1 text-xs text-primary">
                        <CheckCircle className="h-3 w-3" />
                        Verified{" "}
                        {new Date(
                          order.payment.verifiedAt,
                        ).toLocaleDateString()}
                      </div>
                    )}

                    {/* Verification Actions - Only for digital payments */}
                    {order.payment.paymentMethod !== "cod" &&
                      order.payment.status !== "completed" &&
                      order.payment.status !== "refunded" && (
                        <div className="pt-2 border-t space-y-2">
                          <Button
                            size="sm"
                            className="w-full rounded-md shadow-sm hover:shadow"
                            onClick={() => setVerifyDialogOpen(true)}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verify {order.payment.paymentMethod.toUpperCase()}{" "}
                            Payment
                          </Button>
                        </div>
                      )}

                    {/* Refund Action */}
                    {order.payment.status === "completed" &&
                      ["refund_requested", "cancelled"].includes(
                        order.status,
                      ) && (
                        <div className="pt-2 border-t">
                          <Button
                            size="sm"
                            variant="destructive"
                            className="w-full"
                            onClick={() => setRefundDialogOpen(true)}
                          >
                            Process Refund (৳
                            {Number(order.payment.amount).toLocaleString()})
                          </Button>
                        </div>
                      )}

                    {/* Refund info */}
                    {order.payment.status === "refunded" && (
                      <div className="pt-2 border-t text-sm">
                        <div className="flex items-center gap-1 text-destructive mb-1">
                          <CheckCircle className="h-3 w-3" />
                          Refunded
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Amount</span>
                          <span>
                            ৳
                            {Number(
                              order.payment.refundedAmount,
                            ).toLocaleString()}
                          </span>
                        </div>
                        {order.payment.refundReason && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {order.payment.refundReason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No payment information
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Notes */}
            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Clock className="h-4 w-4" />
                    Customer Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Update Status Dialog */}
        <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Order Status</DialogTitle>
              <DialogDescription>
                Change the status for order {order.orderNumber}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Current Status</Label>
                <Badge
                  variant={getStatusVariant(order.status)}
                  className="ml-2"
                >
                  {order.status.replace(/_/g, " ")}
                </Badge>
              </div>
              <div>
                <Label>New Status</Label>
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="">Select status...</option>
                  {ORDER_STATUSES.filter((s) => s !== order.status).map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </Select>
              </div>
              {newStatus === "out_for_delivery" &&
                order.payment?.paymentMethod === "cod" &&
                order.payment?.status !== "completed" && (
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-amber-800 dark:text-amber-200">
                        <strong className="font-semibold">
                          COD Payment Auto-Completion:
                        </strong>{" "}
                        The payment for this COD order will be automatically
                        marked as <strong>completed</strong> when you update to
                        {" &quot;"}Out for Delivery{"&quot;"}.
                      </div>
                    </div>
                  </div>
                )}
              <div>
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
                onClick={() =>
                  updateStatusMutation.mutate({
                    orderId,
                    status: newStatus,
                    notes: statusNotes || undefined,
                  })
                }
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
                Enter transaction ID and payer number to verify this{" "}
                {order.payment?.paymentMethod.toUpperCase()} payment
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3 text-sm">
                <p className="text-amber-800 dark:text-amber-200">
                  <strong className="text-amber-900 dark:text-amber-100">
                    Important:
                  </strong>{" "}
                  Both transaction ID and payer phone number must match exactly
                  with what the buyer submitted.
                </p>
              </div>
              {order.payment?.transactionId && (
                <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 p-3 text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                    Buyer&apos;s Transaction ID:
                  </p>
                  <p className="font-mono text-sm text-blue-700 dark:text-blue-300">
                    {order.payment.transactionId}
                  </p>
                </div>
              )}
              {order.payment?.payerPhone && (
                <div className="rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 p-3 text-sm">
                  <p className="font-medium text-green-900 dark:text-green-100 mb-1">
                    Buyer&apos;s Payer Phone:
                  </p>
                  <p className="font-mono text-sm text-green-700 dark:text-green-300">
                    {order.payment.payerPhone}
                  </p>
                </div>
              )}
              <div>
                <Label>Transaction ID *</Label>
                <Input
                  placeholder="Enter transaction ID..."
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="font-mono shadow-sm"
                />
              </div>
              <div>
                <Label>Payer Phone Number *</Label>
                <Input
                  placeholder="Enter payer phone number..."
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  className="font-mono shadow-sm"
                  type="tel"
                />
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
                  verifyDigitalMutation.mutate({ transactionId, payerPhone })
                }
                disabled={
                  !transactionId.trim() ||
                  !payerPhone.trim() ||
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
                Process a refund for order {order.orderNumber}. Amount: ৳
                {Number(order.payment?.amount || 0).toLocaleString()}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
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
              <div>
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
              <div>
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
