import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Package, Clock, ChevronRight } from "lucide-react";

import { requireBuyer } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/orders/")({
  component: OrdersPage,
  beforeLoad: async (opts) => {
    const session = await requireBuyer({ context: opts.context });
    return { session };
  },
});

const STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Payment Pending", value: "payment_pending" },
  { label: "Processing", value: "processing" },
  { label: "Ready to Ship", value: "ready_to_ship" },
  { label: "Shipped", value: "shipped" },
  { label: "In Transit", value: "in_transit" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Refund Requested", value: "refund_requested" },
  { label: "Refunded", value: "refunded" },
];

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
    month: "short",
    day: "numeric",
  });
}

function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["orders", "list", activeFilter, page],
    queryFn: async () => {
      return await client.order.getOrders({
        page,
        limit: 10,
        status: activeFilter || undefined,
      });
    },
  });

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  const handleFilterChange = (value: string) => {
    setActiveFilter(value);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Breadcrumb + Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link to="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-foreground">My Orders</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            My Orders
          </h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your orders
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => handleFilterChange(filter.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilter === filter.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <Card>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground">Loading orders...</div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12">
                <div className="rounded-full bg-muted p-4 w-16 h-16 mx-auto flex items-center justify-center mb-4">
                  <Package className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground">
                  {activeFilter
                    ? "No orders match this filter"
                    : "No orders yet"}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {activeFilter
                    ? "Try a different status filter"
                    : "Start shopping to place your first order"}
                </p>
                <Button asChild variant="outline" className="mt-4">
                  <Link
                    to="/products/all"
                    search={{
                      page: 1,
                      limit: 20,
                      sortBy: "createdAt",
                      sortOrder: "desc",
                    }}
                  >
                    Browse Products
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map(
                  (order: {
                    id: string;
                    orderNumber: string;
                    status: string;
                    total: string;
                    createdAt: Date | string;
                    items: unknown[];
                  }) => (
                    <Link
                      key={order.id}
                      to="/orders/$orderId"
                      params={{ orderId: order.id }}
                      className="block rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 p-4 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="font-semibold text-foreground">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                            >
                              {STATUS_LABELS[order.status] || order.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {formatDate(order.createdAt)}
                            </span>
                            <span>
                              {order.items.length}{" "}
                              {order.items.length === 1 ? "item" : "items"}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <span className="font-semibold text-foreground">
                            ৳{parseFloat(order.total).toFixed(2)}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    </Link>
                  ),
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
