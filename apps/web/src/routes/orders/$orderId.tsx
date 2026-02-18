import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  Clock,
  Loader2,
  RotateCcw,
  Star,
} from "lucide-react";

import { requireBuyer } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WriteReviewModal } from "@/components/reviews/write-review-modal";

// Type definitions for Order and related entities
interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  salePrice: string | null;
  subtotal: string;
  thumbnailUrl: string | null;
  product: {
    name: string;
    slug: string;
    thumbnailUrl: string | null;
  };
}

interface Payment {
  id: string;
  paymentMethod: string;
  status: string;
  amount: string;
}

interface TrackingUpdate {
  id: string;
  status: string;
  location: string | null;
  notes: string | null;
  timestamp: Date;
  createdAt: Date | string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  subtotal: string;
  deliveryFee: string;
  tax: string;
  discount: string;
  createdAt: Date;
  deliveredAt: Date | null;
  estimatedDeliveryDate: Date | null;
  notes: string | null;
  deliveryFullName: string;
  deliveryPhoneNumber: string;
  deliveryAddressLine1: string;
  deliveryAddressLine2: string | null;
  deliveryCity: string;
  deliveryDistrict: string;
  deliveryPostalCode: string | null;
  items: OrderItem[];
  payment: Payment | null;
  tracking: TrackingUpdate[];
}

export const Route = createFileRoute("/orders/$orderId")({
  component: OrderDetailPage,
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
    case "refund_requested":
    case "refunded":
      return "text-orange-600 bg-orange-50";
    default:
      return "text-gray-600 bg-gray-50";
  }
}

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

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewingProduct, setReviewingProduct] = useState<{
    productId: string;
    productName: string;
    orderItemId: string;
  } | null>(null);

  const {
    data: orderData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      return await client.order.getOrderById({ orderId });
    },
  });

  // Cast to proper type to handle Drizzle relation types
  const order = orderData as unknown as Order | undefined;

  // Check which products user has already reviewed
  const { data: userReviews } = useQuery({
    queryKey: ["buyer", "reviews"],
    queryFn: async () => {
      return await client.review.getUserReviews({});
    },
    enabled: order?.status === "delivered",
  });

  const reorderMutation = useMutation({
    mutationFn: async () => {
      if (!order) return;
      for (const item of order.items) {
        await client.cart.addItem({
          productId: item.productId,
          quantity: item.quantity,
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("All items added to cart");
    },
    onError: (err: Error) => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.error(getErrorMessage(err, "re-adding items to cart"));
    },
  });

  // ── Cancel order ────────────────────────────────────
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const cancelMutation = useMutation({
    mutationFn: async () => {
      return await client.order.cancelOrder({
        orderId,
        reason: cancelReason,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      if (order?.payment?.status === "completed") {
        const t = order ? parseFloat(order.total) : 0;
        const df = order ? parseFloat(order.deliveryFee) : 0;
        const preShip = [
          "pending",
          "payment_pending",
          "payment_confirmed",
          "processing",
          "ready_to_ship",
        ];
        const amt = preShip.includes(order?.status ?? "")
          ? t
          : Math.max(0, t - 2 * df);
        toast.success(
          `Order cancelled. Refund of ৳${amt.toFixed(2)} is pending vendor confirmation.`,
        );
      } else {
        toast.success("Order cancelled.");
      }
      setShowCancelConfirm(false);
      setCancelReason("");
    },
    onError: (err: Error) => {
      toast.error(getErrorMessage(err, "cancelling your order"));
    },
  });

  // ── Request refund (post-ship) ──────────────────────
  const [showRefundConfirm, setShowRefundConfirm] = useState(false);
  const [refundReason, setRefundReason] = useState("");

  const refundMutation = useMutation({
    mutationFn: async () => {
      return await client.order.requestRefund({
        orderId,
        reason: refundReason,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      const t = order ? parseFloat(order.total) : 0;
      const df = order ? parseFloat(order.deliveryFee) : 0;
      const refundAmt = Math.max(0, t - 2 * df);
      toast.success(
        `Refund of ৳${refundAmt.toFixed(2)} requested – pending vendor confirmation.`,
      );
      setShowRefundConfirm(false);
      setRefundReason("");
    },
    onError: (err: Error) => {
      toast.error(getErrorMessage(err, "submitting refund request"));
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
              The order you&apos;re looking for doesn&apos;t exist or you
              don&apos;t have access to it.
            </p>
            <Button onClick={() => void navigate({ to: "/orders" })}>
              Back to Orders
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const subtotal = parseFloat(order.subtotal);
  const deliveryFee = parseFloat(order.deliveryFee);
  const tax = parseFloat(order.tax);
  const discount = parseFloat(order.discount);
  const total = parseFloat(order.total);
  const tracking = order.tracking || [];

  const CANCELLABLE = [
    "pending",
    "payment_pending",
    "payment_confirmed",
    "processing",
    "ready_to_ship",
    "shipped",
  ];
  const canCancel = CANCELLABLE.includes(order.status);
  // Cancel refund preview: full before shipped, partial at shipped
  const PRE_SHIP = [
    "pending",
    "payment_pending",
    "payment_confirmed",
    "processing",
    "ready_to_ship",
  ];
  const cancelRefundPreview = PRE_SHIP.includes(order.status)
    ? total
    : Math.max(0, total - 2 * deliveryFee);
  // Request Refund only once the order is past cancellation window
  const POST_SHIP = ["in_transit", "out_for_delivery", "delivered"];
  const canRequestRefund =
    POST_SHIP.includes(order.status) && order.payment?.status === "completed";
  const refundPreview = Math.max(0, total - 2 * deliveryFee);

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back link + header */}
        <div className="mb-6">
          <Link
            to="/orders"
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
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}
              >
                {STATUS_LABELS[order.status] || order.status}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void reorderMutation.mutateAsync()}
                disabled={reorderMutation.isPending}
              >
                {reorderMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                ) : (
                  <RotateCcw className="h-4 w-4 mr-1.5" />
                )}
                Reorder
              </Button>
            </div>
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
                    {tracking.map((entry, index) => (
                      <div key={entry.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${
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
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Items ({order.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item, index) => (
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
                          {/* Write Review Button for Delivered Orders */}
                          {order.status === "delivered" && (
                            <div className="mt-2">
                              {userReviews?.reviews?.some(
                                (r: {
                                  productId: string;
                                  orderItemId: string;
                                }) =>
                                  r.productId === item.productId &&
                                  r.orderItemId === item.id,
                              ) ? (
                                <Link
                                  to="/reviews"
                                  className="text-xs text-green-600 hover:underline inline-flex items-center gap-1"
                                >
                                  <Star className="size-3 fill-green-600" />
                                  Review submitted
                                </Link>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setReviewingProduct({
                                      productId: item.productId,
                                      productName: item.productName,
                                      orderItemId: item.id,
                                    });
                                    setReviewModalOpen(true);
                                  }}
                                  className="h-7 text-xs"
                                >
                                  <Star className="size-3 mr-1" />
                                  Write Review
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-foreground">
                            ৳{parseFloat(item.subtotal).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Delivery Address */}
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

            {/* Payment Info */}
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
                  {order.payment?.paymentMethod === "cod" && (
                    <p className="text-sm text-muted-foreground pt-2">
                      Please keep ৳{total.toFixed(2)} ready for payment upon
                      delivery
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column – Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">
                      ৳{subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span className="text-foreground">
                      {deliveryFee === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `৳${deliveryFee.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {tax > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span className="text-foreground">৳{tax.toFixed(2)}</span>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-৳{discount.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-base font-semibold">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground">৳{total.toFixed(2)}</span>
                  </div>
                </div>

                {order.estimatedDeliveryDate && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-blue-900">
                      <Clock className="h-4 w-4" />
                      <div>
                        <p className="font-medium">Estimated Delivery</p>
                        <p>{formatDate(order.estimatedDeliveryDate)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {order.notes && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm font-medium text-foreground mb-1">
                      Notes
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.notes}
                    </p>
                  </div>
                )}

                {/* ── Cancel Order ─────────────────────── */}
                {canCancel && !showCancelConfirm && !showRefundConfirm && (
                  <Button
                    variant="outline"
                    className="w-full border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => setShowCancelConfirm(true)}
                  >
                    Cancel Order
                  </Button>
                )}
                {showCancelConfirm && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-3">
                    <p className="text-sm font-semibold text-red-900">
                      Cancel this order?
                    </p>
                    <p className="text-xs text-red-700">
                      This cannot be undone.
                      {order.payment?.status === "completed" && (
                        <span className="font-medium">
                          {" "}
                          A refund of ৳{cancelRefundPreview.toFixed(2)} will be
                          requested from the vendor.
                          {order.status === "shipped" && (
                            <span> (shipping fee deducted)</span>
                          )}
                        </span>
                      )}
                    </p>
                    <textarea
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Why are you cancelling?"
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

                {/* ── Request Refund (after shipped) ─── */}
                {canRequestRefund &&
                  !showCancelConfirm &&
                  !showRefundConfirm && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowRefundConfirm(true)}
                    >
                      Request Refund
                    </Button>
                  )}
                {showRefundConfirm && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-3">
                    <p className="text-sm font-semibold text-amber-900">
                      Request a refund?
                    </p>
                    <div className="text-xs text-amber-800 space-y-1">
                      <p>
                        Refund amount:{" "}
                        <span className="font-semibold">
                          ৳{refundPreview.toFixed(2)}
                        </span>
                      </p>
                      {deliveryFee > 0 && (
                        <p>
                          Return shipping deduction: ৳
                          {(2 * deliveryFee).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <textarea
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      placeholder="Reason for refund…"
                      className="w-full text-sm border border-amber-300 rounded-md p-2 resize-none bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => void refundMutation.mutateAsync()}
                        disabled={
                          refundMutation.isPending || !refundReason.trim()
                        }
                      >
                        {refundMutation.isPending && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                        )}
                        Submit Request
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowRefundConfirm(false);
                          setRefundReason("");
                        }}
                      >
                        Back
                      </Button>
                    </div>
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={() => void reorderMutation.mutateAsync()}
                  disabled={reorderMutation.isPending}
                >
                  {reorderMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  ) : (
                    <RotateCcw className="h-4 w-4 mr-1.5" />
                  )}
                  Reorder
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Need help? Contact our support team
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Write Review Modal */}
      {reviewingProduct && (
        <WriteReviewModal
          productId={reviewingProduct.productId}
          productName={reviewingProduct.productName}
          orderItemId={reviewingProduct.orderItemId}
          open={reviewModalOpen}
          onClose={() => {
            setReviewModalOpen(false);
            setReviewingProduct(null);
          }}
        />
      )}
    </div>
  );
}
