import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, ShieldCheck, ShieldOff } from "lucide-react";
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
import { getErrorMessage } from "@/utils/error";
import { client } from "@/utils/orpc";

export const Route = createFileRoute("/iamadmin/products")({
  component: AdminProductsPage,
});

function AdminProductsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    productId: string;
    productName: string;
    newStatus: "active" | "inactive";
  }>({ open: false, productId: "", productName: "", newStatus: "active" });

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-products", statusFilter, search, page],
    queryFn: () =>
      client.admin.getAdminProducts({
        status: statusFilter || undefined,
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (params: {
      productId: string;
      status: "active" | "inactive";
    }) => client.admin.updateProductStatus(params),
    onSuccess: (_, variables) => {
      toast.success(
        `Product ${variables.status === "active" ? "activated" : "suspended"} successfully`,
      );
      void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setConfirmDialog({
        open: false,
        productId: "",
        productName: "",
        newStatus: "active",
      });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">
          Product Management
        </h1>
        <p className="text-muted-foreground">
          Manage all products across vendors
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-border bg-card shadow-sm">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products or vendors..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-[180px]"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
              <option value="out_of_stock">Out of Stock</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card className="border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            Products ({data?.pagination?.totalCount || 0})
          </CardTitle>
          <CardDescription>
            Activate or suspend products across the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : data?.products && data.products.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.products.map(
                      (prod: {
                        id: string;
                        name: string;
                        thumbnailUrl: string | null;
                        price: string;
                        salePrice: string | null;
                        stockQuantity: number;
                        status: string;
                        vendorId: string;
                        vendorName: string;
                        vendorStatus: string;
                        categoryName: string;
                        createdAt: Date;
                      }) => (
                        <TableRow key={prod.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {prod.thumbnailUrl ? (
                                <img
                                  src={prod.thumbnailUrl}
                                  alt={prod.name}
                                  className="h-10 w-10 rounded-md object-cover"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center text-xs text-muted-foreground">
                                  N/A
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-medium text-sm truncate max-w-[200px]">
                                  {prod.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(
                                    prod.createdAt,
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm">{prod.vendorName}</p>
                              {prod.vendorStatus === "suspended" && (
                                <Badge
                                  variant="destructive"
                                  className="text-[10px] mt-0.5"
                                >
                                  Suspended Vendor
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {prod.categoryName}
                          </TableCell>
                          <TableCell className="text-right text-sm font-medium">
                            <span className="text-price">
                              ৳{Number(prod.price).toLocaleString()}
                            </span>
                            {prod.salePrice && (
                              <span className="block text-xs text-muted-foreground line-through">
                                ৳{Number(prod.salePrice).toLocaleString()}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {prod.stockQuantity}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                prod.status === "active"
                                  ? "default"
                                  : prod.status === "inactive"
                                    ? "destructive"
                                    : "secondary"
                              }
                              className="text-xs"
                            >
                              {prod.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {prod.status === "active" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-destructive hover:text-destructive"
                                onClick={() =>
                                  setConfirmDialog({
                                    open: true,
                                    productId: prod.id,
                                    productName: prod.name,
                                    newStatus: "inactive",
                                  })
                                }
                              >
                                <ShieldOff className="h-3.5 w-3.5 mr-1" />
                                Suspend
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600 hover:text-green-700"
                                onClick={() =>
                                  setConfirmDialog({
                                    open: true,
                                    productId: prod.id,
                                    productName: prod.name,
                                    newStatus: "active",
                                  })
                                }
                              >
                                <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                                Activate
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Page {data.pagination.currentPage} of{" "}
                    {data.pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page >= data.pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">
                {search || statusFilter
                  ? "Try adjusting your filters"
                  : "No products have been created yet"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirm Status Change Dialog */}
      <Dialog
        open={confirmDialog.open}
        onOpenChange={(open) =>
          !open &&
          setConfirmDialog({
            open: false,
            productId: "",
            productName: "",
            newStatus: "active",
          })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmDialog.newStatus === "active"
                ? "Activate Product"
                : "Suspend Product"}
            </DialogTitle>
            <DialogDescription>
              {confirmDialog.newStatus === "active"
                ? `Are you sure you want to activate "${confirmDialog.productName}"? It will become visible on the storefront.`
                : `Are you sure you want to suspend "${confirmDialog.productName}"? It will be hidden from the storefront.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setConfirmDialog({
                  open: false,
                  productId: "",
                  productName: "",
                  newStatus: "active",
                })
              }
            >
              Cancel
            </Button>
            <Button
              variant={
                confirmDialog.newStatus === "active" ? "default" : "destructive"
              }
              disabled={updateStatusMutation.isPending}
              onClick={() =>
                updateStatusMutation.mutate({
                  productId: confirmDialog.productId,
                  status: confirmDialog.newStatus,
                })
              }
            >
              {updateStatusMutation.isPending
                ? "Updating..."
                : confirmDialog.newStatus === "active"
                  ? "Activate"
                  : "Suspend"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
