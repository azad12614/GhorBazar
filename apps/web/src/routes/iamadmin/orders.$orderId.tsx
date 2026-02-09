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

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();

  const [newStatus, setNewStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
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

  const verifyCODMutation = useMutation({
    mutationFn: () => client.admin.verifyCODPayment({ orderId }),
    onSuccess: () => {
      toast.success("COD payment verified");
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const verifyDigitalMutation = useMutation({
    mutationFn: (txnId: string) =>
      client.admin.verifyDigitalPayment({ orderId, transactionId: txnId }),
    onSuccess: () => {
      toast.success("Digital payment verified");
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
      setVerifyDialogOpen(false);
      setTransactionId("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const processRefundMutation = useMutation({
    mutationFn: (reason: string) =>
      client.admin.processRefund({ orderId, reason }),
    onSuccess: (data: { message: string }) => {
      toast.success(data.message || "Refund processed");
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setRefundDialogOpen(false);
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
        <p className="text-gray-500">Order not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link to="/iamadmin/orders">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Orders
        </Button>
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
          <p className="text-sm text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getStatusVariant(order.status)} className="text-sm">
            {order.status.replace(/_/g, " ")}
          </Badge>
          <Button size="sm" onClick={() => setStatusDialogOpen(true)}>
            Update Status
          </Button>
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
                        <p className="text-xs text-gray-500">
                          Vendor: {item.vendor?.name || "Unknown"} &middot; Qty:{" "}
                          {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          ৳{Number(item.subtotal).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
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
                  <span className="text-gray-500">Subtotal</span>
                  <span>৳{Number(order.subtotal).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Delivery Fee</span>
                  <span>৳{Number(order.deliveryFee).toLocaleString()}</span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Discount</span>
                    <span className="text-green-600">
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
                            className={`h-3 w-3 rounded-full ${i === 0 ? "bg-primary" : "bg-gray-300"}`}
                          />
                          {i < order.tracking.length - 1 && (
                            <div className="w-0.5 flex-1 bg-gray-200 mt-1" />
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
                            <p className="text-sm text-gray-600 mt-1">
                              {track.notes}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-0.5">
                            {new Date(track.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No tracking history</p>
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
              <p className="text-sm text-gray-500">{order.user?.email}</p>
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
                    <span className="text-gray-500">Method</span>
                    <Badge variant="outline">
                      {order.payment.paymentMethod.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Status</span>
                    <Badge
                      variant={
                        order.payment.status === "completed"
                          ? "default"
                          : order.payment.status === "failed"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {order.payment.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Amount</span>
                    <span className="font-medium">
                      ৳{Number(order.payment.amount).toLocaleString()}
                    </span>
                  </div>
                  {order.payment.transactionId && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Transaction ID</span>
                      <span className="font-mono text-xs">
                        {order.payment.transactionId}
                      </span>
                    </div>
                  )}
                  {order.payment.verifiedAt && (
                    <div className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="h-3 w-3" />
                      Verified{" "}
                      {new Date(order.payment.verifiedAt).toLocaleDateString()}
                    </div>
                  )}

                  {/* Verification Actions */}
                  {order.payment.status !== "completed" &&
                    order.payment.status !== "refunded" && (
                      <div className="pt-2 border-t space-y-2">
                        {order.payment.paymentMethod === "cod" ? (
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={() => verifyCODMutation.mutate()}
                            disabled={verifyCODMutation.isPending}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {verifyCODMutation.isPending
                              ? "Verifying..."
                              : "Verify COD Payment"}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={() => setVerifyDialogOpen(true)}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verify Payment
                          </Button>
                        )}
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
                      <div className="flex items-center gap-1 text-orange-600 mb-1">
                        <CheckCircle className="h-3 w-3" />
                        Refunded
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Amount</span>
                        <span>
                          ৳
                          {Number(
                            order.payment.refundedAmount,
                          ).toLocaleString()}
                        </span>
                      </div>
                      {order.payment.refundReason && (
                        <p className="text-xs text-gray-500 mt-1">
                          {order.payment.refundReason}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No payment information</p>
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
                <p className="text-sm text-gray-700">{order.notes}</p>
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
              <Badge variant={getStatusVariant(order.status)} className="ml-2">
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
              {updateStatusMutation.isPending ? "Updating..." : "Update Status"}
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
              Enter the transaction ID to verify this payment
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label>Transaction ID</Label>
            <Input
              placeholder="Enter transaction ID..."
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setVerifyDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => verifyDigitalMutation.mutate(transactionId)}
              disabled={
                !transactionId.trim() || verifyDigitalMutation.isPending
              }
            >
              {verifyDigitalMutation.isPending
                ? "Verifying..."
                : "Verify Payment"}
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
          <div>
            <Label>Refund Reason</Label>
            <Textarea
              placeholder="Enter reason for the refund..."
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              rows={3}
            />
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
              onClick={() => processRefundMutation.mutate(refundReason)}
              disabled={!refundReason.trim() || processRefundMutation.isPending}
            >
              {processRefundMutation.isPending
                ? "Processing..."
                : "Confirm Refund"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
