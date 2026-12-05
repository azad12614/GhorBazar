import { z } from "zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { requireVendor } from "@/lib/auth-guards";
import { client, queryClient } from "@/utils/orpc";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/vendor/products/")({
  component: VendorProductsList,
  beforeLoad: async (opts) => {
    const session = await requireVendor({ context: opts.context });

    return { session };
  },
});

const productStatusSchema = z.enum([
  "draft",
  "active",
  "inactive",
  "out_of_stock",
]);
type ProductStatus = z.infer<typeof productStatusSchema>;
const statusFilterSchema = z.enum([...productStatusSchema.options, "all"]);

type Product = {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  price: string;
  salePrice: string | null;
  stockQuantity: number;
  reservedStock: number;
  status: string;
  categoryName: string;
  createdAt: Date;
  updatedAt: Date;
};

function VendorProductsList() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">(
    "all",
  );
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editStockValue, setEditStockValue] = useState<number>(0);

  // Fetch products
  const {
    data: productsData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["vendor", "products", page, statusFilter],
    queryFn: async () => {
      return await client.vendor.getProducts({
        page,
        limit: 20,
        status: statusFilter === "all" ? undefined : statusFilter,
      });
    },
  });

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      return await client.vendor.deleteProduct({ productId });
    },
    onSuccess: () => {
      toast.success("Product deleted successfully");
      setDeleteConfirmId(null);
      void queryClient.invalidateQueries({ queryKey: ["vendor", "products"] });
      void queryClient.invalidateQueries({
        queryKey: ["vendor", "productCount"],
      });
    },
    onError: () => {
      toast.error("Failed to delete product");
    },
  });

  // Update stock mutation
  const updateStockMutation = useMutation({
    mutationFn: async ({
      productId,
      stockQuantity,
    }: {
      productId: string;
      stockQuantity: number;
    }) => {
      return await client.vendor.updateProduct({ productId, stockQuantity });
    },
    onSuccess: () => {
      toast.success("Stock updated successfully");
      setEditingStockId(null);
      void queryClient.invalidateQueries({ queryKey: ["vendor", "products"] });
    },
    onError: () => {
      toast.error("Failed to update stock");
    },
  });

  const handleStockEdit = (product: Product) => {
    setEditingStockId(product.id);
    setEditStockValue(product.stockQuantity);
  };

  const handleStockSave = (productId: string) => {
    if (editStockValue < 0) {
      toast.error("Stock quantity cannot be negative");
      return;
    }
    updateStockMutation.mutate({ productId, stockQuantity: editStockValue });
  };

  const handleStockCancel = () => {
    setEditingStockId(null);
    setEditStockValue(0);
  };

  const products = productsData?.products ?? [];
  const pagination = productsData?.pagination;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      case "inactive":
        return <Badge variant="outline">Inactive</Badge>;
      case "out_of_stock":
        return <Badge variant="destructive">Out of Stock</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatPrice = (price: string | number) => {
    const numPrice = typeof price === "string" ? parseFloat(price) : price;
    return `৳${numPrice.toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Link to="/vendor/dashboard" className="hover:text-foreground">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-foreground">Products</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">
              My Products
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your product listings
            </p>
          </div>
          <Link to="/vendor/products/add">
            <Button className="bg-gradient-hero hover:opacity-90 transition-opacity">
              <svg
                className="h-4 w-4 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add New Product
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">
                  Filter by Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(statusFilterSchema.parse(e.target.value));
                    setPage(1);
                  }}
                  className="flex h-9 w-full sm:w-[200px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="inactive">Inactive</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
              {pagination && (
                <div className="flex items-end">
                  <p className="text-sm text-muted-foreground">
                    Showing {products.length} of {pagination.total} products
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle>Products</CardTitle>
            <CardDescription>
              Click on a product to edit or manage it
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground">Loading products...</div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="mx-auto h-12 w-12 text-muted-foreground/50"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-foreground">
                  No products found
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {statusFilter !== "all"
                    ? "Try changing the filter or add a new product."
                    : "Get started by adding your first product."}
                </p>
                <Link
                  to="/vendor/products/add"
                  className={buttonVariants({ className: "mt-4" })}
                >
                  Add Your First Product
                </Link>
              </div>
            ) : (
              <>
                <div className="rounded-md border overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr className="border-b">
                        <th className="h-10 px-4 text-left font-medium text-muted-foreground w-[80px]">
                          Image
                        </th>
                        <th className="h-10 px-4 text-left font-medium text-muted-foreground">
                          Product
                        </th>
                        <th className="h-10 px-4 text-left font-medium text-muted-foreground">
                          Category
                        </th>
                        <th className="h-10 px-4 text-right font-medium text-muted-foreground">
                          Price
                        </th>
                        <th className="h-10 px-4 text-center font-medium text-muted-foreground">
                          Stock
                        </th>
                        <th className="h-10 px-4 text-center font-medium text-muted-foreground">
                          Status
                        </th>
                        <th className="h-10 px-4 text-right font-medium text-muted-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr
                          key={product.id}
                          className="border-b cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() =>
                            void navigate({
                              to: "/vendor/products/$productId/edit",
                              params: { productId: product.id },
                            })
                          }
                        >
                          <td className="p-4">
                            {product.thumbnailUrl ? (
                              <img
                                src={product.thumbnailUrl}
                                alt={product.name}
                                className="w-12 h-12 object-cover rounded-md"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center">
                                <svg
                                  className="h-6 w-6 text-muted-foreground"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-medium text-foreground line-clamp-1">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Added{" "}
                                {new Date(
                                  product.createdAt,
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-sm text-muted-foreground">
                              {product.categoryName}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {product.salePrice ? (
                              <div>
                                <p className="font-medium text-foreground">
                                  {formatPrice(product.salePrice)}
                                </p>
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatPrice(product.price)}
                                </p>
                              </div>
                            ) : (
                              <p className="font-medium text-foreground">
                                {formatPrice(product.price)}
                              </p>
                            )}
                          </td>
                          <td
                            className="p-4 text-center"
                            onClick={(e: React.MouseEvent) =>
                              e.stopPropagation()
                            }
                          >
                            {editingStockId === product.id ? (
                              <div className="flex items-center justify-center gap-1">
                                <input
                                  type="number"
                                  value={editStockValue}
                                  onChange={(e) =>
                                    setEditStockValue(
                                      parseInt(e.target.value) || 0,
                                    )
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      handleStockSave(product.id);
                                    } else if (e.key === "Escape") {
                                      handleStockCancel();
                                    }
                                  }}
                                  className="w-16 h-8 px-2 text-center text-sm border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                                  autoFocus
                                  min="0"
                                />
                                <button
                                  onClick={() => handleStockSave(product.id)}
                                  disabled={updateStockMutation.isPending}
                                  className="p-1 text-green-600 hover:bg-green-50 rounded disabled:opacity-50"
                                  title="Save (Enter)"
                                >
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                </button>
                                <button
                                  onClick={handleStockCancel}
                                  disabled={updateStockMutation.isPending}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                                  title="Cancel (Esc)"
                                >
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12"
                                    />
                                  </svg>
                                </button>
                              </div>
                            ) : (
                              <div
                                className="flex items-center justify-center gap-1 cursor-pointer hover:bg-muted/50 rounded px-2 py-1 group"
                                onClick={() => handleStockEdit(product)}
                                title="Click to edit stock"
                              >
                                <span
                                  className={`text-sm font-medium ${
                                    product.stockQuantity -
                                      product.reservedStock <=
                                    0
                                      ? "text-destructive"
                                      : product.stockQuantity -
                                            product.reservedStock <=
                                          10
                                        ? "text-warning"
                                        : "text-foreground"
                                  }`}
                                >
                                  {product.stockQuantity -
                                    product.reservedStock}
                                </span>
                                {product.reservedStock > 0 && (
                                  <span className="text-xs text-muted-foreground">
                                    /{product.stockQuantity}
                                  </span>
                                )}
                                <svg
                                  className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                  />
                                </svg>
                              </div>
                            )}
                          </td>
                          <td className="p-4 text-center">
                            {getStatusBadge(product.status)}
                          </td>
                          <td className="p-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                onClick={(e: React.MouseEvent) =>
                                  e.stopPropagation()
                                }
                              >
                                <Button variant="ghost" size="icon">
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                                    />
                                  </svg>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    void navigate({
                                      to: "/vendor/products/$productId/edit",
                                      params: { productId: product.id },
                                    });
                                  }}
                                >
                                  <svg
                                    className="h-4 w-4 mr-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                  </svg>
                                  Edit
                                </DropdownMenuItem>
                                {/* Only show "View Listing" for active products */}
                                {product.status === "active" && (
                                  <DropdownMenuItem
                                    onClick={(e: React.MouseEvent) => {
                                      e.stopPropagation();
                                      window.open(
                                        `/products/${product.slug}`,
                                        "_blank",
                                      );
                                    }}
                                  >
                                    <svg
                                      className="h-4 w-4 mr-2"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                      />
                                    </svg>
                                    View Listing
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive"
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    setDeleteConfirmId(product.id);
                                  }}
                                >
                                  <svg
                                    className="h-4 w-4 mr-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">
                      Page {pagination.page} of {pagination.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1 || isFetching}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= pagination.totalPages || isFetching}
                        onClick={() =>
                          setPage((p) => Math.min(pagination.totalPages, p + 1))
                        }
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

        {/* Delete Confirmation Dialog */}
        {deleteConfirmId && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setDeleteConfirmId(null)}
          >
            <div
              className="bg-background rounded-lg shadow-lg max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-semibold mb-2">Delete Product</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Are you sure you want to delete this product? This action cannot
                be undone.
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirmId(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deleteProductMutation.mutate(deleteConfirmId)}
                  disabled={deleteProductMutation.isPending}
                >
                  {deleteProductMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
