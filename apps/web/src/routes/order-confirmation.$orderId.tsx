import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { client } from "@/utils/orpc";
import {
  Loader2,
  CheckCircle,
  Package,
  MapPin,
  CreditCard,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/order-confirmation/$orderId")({
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { orderId } = Route.useParams();
  const navigate = useNavigate();

  // Fetch order details
  const {
    data: orderData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      return await client.order.getOrderById({ orderId });
    },
    retry: 1,
  });

  // Type assertion for the API response
  const order = orderData as
    | {
        orderNumber: string;
        status: string;
        total: string;
        subtotal: string;
        deliveryFee: string;
        tax: string;
        discount: string;
        createdAt: Date | string;
        deliveryFullName: string;
        deliveryPhoneNumber: string;
        deliveryAddressLine1: string;
        deliveryAddressLine2?: string | null;
        deliveryCity: string;
        deliveryDistrict: string;
        deliveryPostalCode?: string | null;
        notes?: string | null;
        estimatedDeliveryDate?: string | Date | null;
        items: {
          id: string;
          quantity: number;
          unitPrice: string;
          subtotal: string;
          product: {
            name: string;
            thumbnailUrl: string | null;
          };
        }[];
        payment: {
          paymentMethod: string;
          status: string;
          transactionId?: string | null;
        } | null;
      }
    | undefined;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-16">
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
            <Button onClick={() => void navigate({ to: "/" })}>
              Return to Home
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

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
      case "payment_pending":
        return "text-amber-600 bg-amber-50";
      case "payment_confirmed":
      case "processing":
        return "text-blue-600 bg-blue-50";
      case "delivered":
        return "text-green-600 bg-green-50";
      case "cancelled":
      case "failed":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusText = (status: string) => {
    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Order Placed Successfully!</h1>
        <p className="text-muted-foreground">
          Thank you for your order. We&apos;ll send you a confirmation once your
          order is shipped.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Details - Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Order Details</span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}
                >
                  {getStatusText(order.status)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Order Number</p>
                  <p className="font-semibold text-lg">{order.orderNumber}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Order Date</p>
                  <p className="font-medium">{formatDate(order.createdAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Items Ordered ({order.items.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={item.id}>
                    {index > 0 && <Separator className="my-4" />}
                    <div className="flex gap-4">
                      <img
                        src={item.product.thumbnailUrl || "/placeholder.png"}
                        alt={item.product.name}
                        className="h-20 w-20 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium">{item.product.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Quantity: {item.quantity}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Price: ৳{parseFloat(item.unitPrice).toFixed(2)} each
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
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
                <p className="font-semibold">{order.deliveryFullName}</p>
                <p className="text-sm text-muted-foreground">
                  {order.deliveryPhoneNumber}
                </p>
                <p className="text-sm">{order.deliveryAddressLine1}</p>
                {order.deliveryAddressLine2 && (
                  <p className="text-sm">{order.deliveryAddressLine2}</p>
                )}
                <p className="text-sm">
                  {order.deliveryCity}, {order.deliveryDistrict}
                  {order.deliveryPostalCode && ` - ${order.deliveryPostalCode}`}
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
                  <span className="font-medium">
                    {order.payment?.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : order.payment?.paymentMethod?.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Payment Status
                  </span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(order.payment?.status || "pending")}`}
                  >
                    {getStatusText(order.payment?.status || "pending")}
                  </span>
                </div>
                {order.payment?.paymentMethod === "cod" && (
                  <p className="text-sm text-muted-foreground pt-2">
                    Please keep ৳{total.toFixed(2)} ready for payment upon
                    delivery
                  </p>
                )}
                {(order.payment?.paymentMethod === "bkash" ||
                  order.payment?.paymentMethod === "nagad") &&
                  order.payment?.transactionId && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-medium text-blue-900 mb-1">
                        Transaction ID
                      </p>
                      <p className="text-sm font-mono text-blue-700">
                        {order.payment.transactionId}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        Your payment will be verified by the seller shortly
                      </p>
                    </div>
                  )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary - Right Column */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>৳{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span>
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
                    <span>৳{tax.toFixed(2)}</span>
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
                  <span>Total</span>
                  <span>৳{total.toFixed(2)}</span>
                </div>
              </div>

              {order.estimatedDeliveryDate && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-blue-900">
                    <Calendar className="h-4 w-4" />
                    <div>
                      <p className="font-medium">Estimated Delivery</p>
                      <p>{formatDate(order.estimatedDeliveryDate)}</p>
                    </div>
                  </div>
                </div>
              )}

              {order.notes && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-1">Your Notes</p>
                  <p className="text-sm text-muted-foreground">{order.notes}</p>
                </div>
              )}

              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={() =>
                    void navigate({
                      to: "/orders/$orderId",
                      params: { orderId },
                    })
                  }
                >
                  View Order Details
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    void navigate({
                      to: "/products/all",
                      search: {
                        page: 1,
                        limit: 20,
                        sortBy: "createdAt",
                        sortOrder: "desc",
                      },
                    })
                  }
                >
                  Continue Shopping
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Need help? Contact our support team
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
