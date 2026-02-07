import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  Clock,
  Loader2,
} from "lucide-react";

import { requireVendor } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/vendor/orders/$orderId")({
  component: VendorOrderDetailPage,
  beforeLoad: async (opts) => {
    await requireVendor({ context: opts.context });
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
    case "refund_requested":
    case "refunded":
      return "text-orange-600 bg-orange-50";
    default:
      return "text-gray-600 bg-gray-50";
  }
}

// Maps current order status → the single next actionable status and its button label
const NEXT_ACTION: Record<string, { status: string; label: string }> = {
  payment_pending: {
    status: "processing",
    label: "Confirm & Start Processing",
  },
  payment_confirmed: { status: "processing", label: "Start Processing" },
  processing: { status: "ready_to_ship", label: "Mark Ready to Ship" },
  ready_to_ship: { status: "shipped", label: "Mark as Shipped" },
  shipped: { status: "delivered", label: "Mark as Delivered" },
};

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateTime(date: Date | string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function VendorOrderDetailPage() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();

  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["vendor", "order", orderId],
    queryFn: async () => {
      return await client.vendor.getVendorOrder({ orderId });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async (nextStatus: string) => {
      return await client.vendor.updateVendorOrderStatus({
        orderId,
        status: nextStatus as
          | "processing"
          | "ready_to_ship"
          | "shipped"
          | "delivered",
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "order", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["vendor", "orders"] });
      toast.success("Order status updated");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update order status");
    },
  });

  // ── Cancel order (vendor) ───────────────────────────
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const cancelMutation = useMutation({
    mutationFn: async () => {
      return await client.vendor.cancelVendorOrder({
        orderId,
        reason: cancelReason,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "order", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["vendor", "orders"] });
      toast.success("Order cancelled.");
      setShowCancelConfirm(false);
      setCancelReason("");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to cancel order");
    },
  });

  // ── Confirm online payment received ────────────────
  const confirmPaymentMutation = useMutation({
    mutationFn: async () => {
      return await client.vendor.confirmVendorPayment({ orderId });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "order", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["vendor", "orders"] });
      void queryClient.invalidateQueries({ queryKey: ["vendor", "products"] });
      toast.success("Payment confirmed. Order is now ready for processing.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to confirm payment");
    },
  });

  // ── Confirm refund sent ─────────────────────────────
  const confirmRefundMutation = useMutation({
    mutationFn: async () => {
      return await client.vendor.confirmRefund({ orderId });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "order", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["vendor", "orders"] });
      toast.success("Refund confirmed and recorded.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to confirm refund");
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-destructive/10 p-3 mb-4">
              <Package className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Order Not Found</h2>
            <p className="text-muted-foreground mb-6">
              This order doesn&apos;t exist or you don&apos;t have access to it.
            </p>
            <Button asChild>
              <Link to="/vendor/orders">Back to Orders</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tracking = order.tracking || [];
  const nextAction = NEXT_ACTION[order.status];

  // Vendor may only cancel while payment has not yet been completed
  const canCancel =
    ["pending", "payment_pending"].includes(order.status) &&
    order.payment?.status !== "completed";

  // Sum only this vendor's items for the subtotal shown in the sidebar
  const vendorSubtotal = order.items.reduce(
    (sum: number, item: { subtotal: string }) =>
      sum + parseFloat(item.subtotal),
    0,
  );

  // Pending-refund amount (used when order.status === "refund_requested")
  const orderTotal = parseFloat(order.total);
  const orderDeliveryFee = parseFloat(order.deliveryFee);
  const wasShipped = tracking.some((t: { status: string }) =>
    ["shipped", "in_transit", "out_for_delivery", "delivered"].includes(
      t.status,
    ),
  );
  const cancelEntry = tracking.find(
    (t: { status: string; notes: string | null }) => t.status === "cancelled",
  );
  const isVendorCancel =
    cancelEntry?.notes?.includes("Cancelled by vendor") ?? false;
  const pendingRefundAmount =
    isVendorCancel || !wasShipped
      ? orderTotal
      : Math.max(0, orderTotal - 2 * orderDeliveryFee);

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back link + header */}
        <div className="mb-6">
          <Link
            to="/vendor/orders"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-3 w-fit"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Order {order.orderNumber}
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}
            >
              {STATUS_LABELS[order.status] || order.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tracking Timeline */}
            {tracking.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Order Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div>
                    {tracking.map(
                      (
                        entry: {
                          id: string;
                          status: string;
                          notes: string | null;
                          createdAt: Date | string;
                        },
                        index: number,
                      ) => (
                        <div key={entry.id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${
                                index === 0
                                  ? "bg-primary ring-4 ring-primary/20"
                                  : "bg-muted-foreground/40"
                              }`}
                            />
                            {index < tracking.length - 1 && (
                              <div
                                className="w-0.5 bg-muted-foreground/20 flex-1 my-1"
                                style={{ minHeight: "24px" }}
                              />
                            )}
                          </div>
                          <div
                            className={`${index === tracking.length - 1 ? "pb-0" : "pb-4"}`}
                          >
                            <p
                              className={`text-sm font-medium ${
                                index === 0
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {STATUS_LABELS[entry.status] || entry.status}
                            </p>
                            {entry.notes && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {entry.notes}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground/60 mt-0.5">
                              {formatDateTime(entry.createdAt)}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Items – only this vendor's items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Items ({order.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map(
                    (
                      item: {
                        id: string;
                        productId: string;
                        thumbnailUrl: string | null;
                        productName: string;
                        quantity: number;
                        unitPrice: string;
                        salePrice: string | null;
                        subtotal: string;
                      },
                      index: number,
                    ) => (
                      <div key={item.id}>
                        {index > 0 && <Separator className="my-4" />}
                        <div className="flex gap-4">
                          <img
                            src={item.thumbnailUrl || "/placeholder.png"}
                            alt={item.productName}
                            className="h-20 w-20 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground">
                              {item.productName}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-0.5">
                              Qty: {item.quantity} × ৳
                              {parseFloat(item.unitPrice).toFixed(2)}
                            </p>
                            {item.salePrice && (
                              <p className="text-xs text-green-600 mt-0.5">
                                Sale price applied
                              </p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-semibold text-foreground">
                              ৳{parseFloat(item.subtotal).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Delivery Address (snapshot) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    {order.deliveryFullName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {order.deliveryPhoneNumber}
                  </p>
                  <p className="text-sm text-foreground">
                    {order.deliveryAddressLine1}
                  </p>
                  {order.deliveryAddressLine2 && (
                    <p className="text-sm text-foreground">
                      {order.deliveryAddressLine2}
                    </p>
                  )}
                  <p className="text-sm text-foreground">
                    {order.deliveryCity}, {order.deliveryDistrict}
                    {order.deliveryPostalCode &&
                      ` - ${order.deliveryPostalCode}`}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Payment Method
                    </span>
                    <span className="font-medium text-foreground">
                      {order.payment?.paymentMethod === "cod"
                        ? "Cash on Delivery"
                        : order.payment?.paymentMethod?.toUpperCase() || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Payment Status
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(order.payment?.status || "pending")}`}
                    >
                      {STATUS_LABELS[order.payment?.status || "pending"] ||
                        order.payment?.status ||
                        "Pending"}
                    </span>
                  </div>
                  {order.payment?.transactionId && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Transaction ID
                      </span>
                      <span className="text-sm font-mono text-foreground">
                        {order.payment.transactionId}
                      </span>
                    </div>
                  )}
                  {order.payment?.paymentMethod === "cod" && (
                    <p className="text-sm text-muted-foreground pt-2">
                      Collect ৳{vendorSubtotal.toFixed(2)} from customer on
                      delivery
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column – Actions & summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Current status badge */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Current Status
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                  >
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>

                <Separator />

                {/* ── Refund pending – vendor must confirm ── */}
                {order.status === "refund_requested" && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg space-y-3">
                    <p className="text-sm font-semibold text-orange-900">
                      Refund Pending
                    </p>
                    <p className="text-xs text-orange-800">
                      The buyer has cancelled or requested a refund. Please send
                      the amount below to the buyer, then confirm here.
                    </p>
                    <div className="flex justify-between text-sm">
                      <span className="text-orange-700">Refund amount</span>
                      <span className="font-semibold text-orange-900">
                        ৳{pendingRefundAmount.toFixed(2)}
                      </span>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => void confirmRefundMutation.mutateAsync()}
                      disabled={confirmRefundMutation.isPending}
                    >
                      {confirmRefundMutation.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                      )}
                      Confirm Refund Sent
                    </Button>
                  </div>
                )}

                {/* ── Payment verification (online payment) ── */}
                {order.status === "pending" && !showCancelConfirm && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                    <p className="text-sm font-semibold text-blue-900">
                      Payment Verification
                    </p>
                    <p className="text-xs text-blue-800">
                      Verify the transaction details below, then confirm payment
                      has been received.
                    </p>
                    {order.payment?.transactionId && (
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Transaction ID</span>
                        <span className="font-mono font-semibold text-blue-900">
                          {order.payment.transactionId}
                        </span>
                      </div>
                    )}
                    {order.payment?.payerPhone && (
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Payer Phone</span>
                        <span className="font-semibold text-blue-900">
                          {order.payment.payerPhone}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-700">Amount</span>
                      <span className="font-semibold text-blue-900">
                        ৳{parseFloat(order.total).toFixed(2)}
                      </span>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => void confirmPaymentMutation.mutateAsync()}
                      disabled={confirmPaymentMutation.isPending}
                    >
                      {confirmPaymentMutation.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                      )}
                      Confirm Payment Received
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => setShowCancelConfirm(true)}
                    >
                      Cancel Order
                    </Button>
                  </div>
                )}

                {/* Cancel confirmation for pending orders */}
                {order.status === "pending" && showCancelConfirm && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-3">
                    <p className="text-sm font-semibold text-red-900">
                      Cancel this order?
                    </p>
                    <p className="text-xs text-red-700">
                      Payment has not been received yet, so no refund is needed.
                      The order will simply be cancelled.
                    </p>
                    <textarea
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Reason for cancellation…"
                      className="w-full text-sm border border-red-300 rounded-md p-2 resize-none bg-white focus:outline-none focus:ring-2 focus:ring-red-400"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => void cancelMutation.mutateAsync()}
                        disabled={
                          cancelMutation.isPending || !cancelReason.trim()
                        }
                      >
                        {cancelMutation.isPending && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                        )}
                        Confirm Cancel
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowCancelConfirm(false);
                          setCancelReason("");
                        }}
                      >
                        Back
                      </Button>
                    </div>
                  </div>
                )}

                {/* ── Normal order flow ── */}
                {order.status !== "refund_requested" &&
                  order.status !== "pending" && (
                    <>
                      {/* Continue order – advance status */}
                      {nextAction && !showCancelConfirm && (
                        <Button
                          className="w-full"
                          onClick={() =>
                            void statusMutation.mutateAsync(nextAction.status)
                          }
                          disabled={statusMutation.isPending}
                        >
                          {statusMutation.isPending && (
                            <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                          )}
                          {nextAction.label}
                        </Button>
                      )}

                      {/* Cancel – only while payment is not yet done */}
                      {canCancel && !showCancelConfirm && (
                        <Button
                          variant="outline"
                          className="w-full border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => setShowCancelConfirm(true)}
                        >
                          Cancel Order
                        </Button>
                      )}

                      {/* Cancel confirmation */}
                      {showCancelConfirm && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-3">
                          <p className="text-sm font-semibold text-red-900">
                            Cancel this order?
                          </p>
                          <p className="text-xs text-red-700">
                            Payment has not been received yet, so no refund is
                            needed. The order will simply be cancelled.
                          </p>
                          <textarea
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Reason for cancellation…"
                            className="w-full text-sm border border-red-300 rounded-md p-2 resize-none bg-white focus:outline-none focus:ring-2 focus:ring-red-400"
                            rows={2}
                          />
                          <div className="flex gap-2">
                            <Button
                              variant="destructive"
                              size="sm"
                              className="flex-1"
                              onClick={() => void cancelMutation.mutateAsync()}
                              disabled={
                                cancelMutation.isPending || !cancelReason.trim()
                              }
                            >
                              {cancelMutation.isPending && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                              )}
                              Confirm Cancel
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setShowCancelConfirm(false);
                                setCancelReason("");
                              }}
                            >
                              Back
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Terminal – no actions left */}
                      {!nextAction && !canCancel && (
                        <p className="text-sm text-muted-foreground text-center">
                          {order.status === "delivered"
                            ? "This order has been delivered."
                            : order.status === "cancelled"
                              ? "This order was cancelled."
                              : order.status === "refunded"
                                ? "This order has been refunded."
                                : "No further actions available."}
                        </p>
                      )}
                    </>
                  )}

                <Separator />

                {/* Vendor subtotal */}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Your Items ({order.items.length})
                  </span>
                  <span className="text-foreground font-semibold">
                    ৳{vendorSubtotal.toFixed(2)}
                  </span>
                </div>

                {/* Customer notes */}
                {order.notes && (
                  <>
                    <Separator />
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-medium text-foreground mb-1">
                        Customer Notes
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {order.notes}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
