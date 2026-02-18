import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  ShoppingBag,
  BadgePercent,
  Clock,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { format, formatDistanceToNow, isPast } from "date-fns";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/iamadmin/deals")({
  component: DealsPage,
});

interface Deal {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  thumbnailUrl: string | null;
  price: string;
  salePrice: string | null;
  stockQuantity: number;
  discountPercentage: number | null;
  dealEndsAt: Date | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
}

interface ProductResult {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  price: string;
  salePrice: string | null;
  stockQuantity: number;
}

// ─── Add Deal Dialog ────────────────────────────────────────────────

function AddDealDialog({
  open,
  onClose,
  existingProductIds,
}: {
  open: boolean;
  onClose: () => void;
  existingProductIds: Set<string>;
}) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<ProductResult | null>(
    null,
  );
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [dealEndsAt, setDealEndsAt] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery]);

  const { data: searchResults, isFetching } = useQuery({
    queryKey: ["admin", "product-search", debouncedQuery],
    queryFn: () => client.admin.searchProducts({ query: debouncedQuery }),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: (data: {
      productId: string;
      discountPercentage?: number;
      dealEndsAt: Date;
      displayOrder: number;
    }) => client.admin.addDeal(data),
    onSuccess: () => {
      toast.success("Deal added successfully");
      void queryClient.invalidateQueries({ queryKey: ["admin-deals"] });
      handleClose();
    },
    onError: (err: Error) => toast.error(getErrorMessage(err, "adding deal")),
  });

  function handleClose() {
    setSearchQuery("");
    setDebouncedQuery("");
    setSelectedProduct(null);
    setDiscountPercentage("");
    setDealEndsAt("");
    setDisplayOrder("0");
    onClose();
  }

  function handleSave() {
    if (!selectedProduct || !dealEndsAt) return;
    addMutation.mutate({
      productId: selectedProduct.id,
      discountPercentage: discountPercentage
        ? parseInt(discountPercentage)
        : undefined,
      dealEndsAt: new Date(dealEndsAt),
      displayOrder: parseInt(displayOrder) || 0,
    });
  }

  const filteredResults = (searchResults ?? []).filter(
    (p: ProductResult) => !existingProductIds.has(p.id),
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg gap-0 p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="text-xl font-semibold">
            Add Deal Product
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-0.5">
            Search and select a product to feature in Today&apos;s Deals
          </p>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5">
          {/* Product Search */}
          {!selectedProduct ? (
            <div className="space-y-2">
              <Label>Search Product</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Type product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {isFetching && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {/* Search Results */}
              {debouncedQuery.length >= 2 && (
                <div className="border border-border rounded-[--radius] divide-y divide-border max-h-56 overflow-y-auto">
                  {filteredResults.length === 0 && !isFetching ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No products found
                    </p>
                  ) : (
                    filteredResults.map((p: ProductResult) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProduct(p)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted/50 transition-colors text-left"
                      >
                        <div className="size-10 rounded-md bg-muted overflow-hidden shrink-0">
                          {p.thumbnailUrl ? (
                            <img
                              src={p.thumbnailUrl}
                              alt={p.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="size-full flex items-center justify-center">
                              <ShoppingBag className="size-4 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ৳{parseInt(p.price).toLocaleString()}
                            {p.salePrice && (
                              <span className="ml-1 text-destructive">
                                → ৳{parseInt(p.salePrice).toLocaleString()}
                              </span>
                            )}
                            {" · "}
                            {p.stockQuantity} in stock
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Selected Product Preview */
            <div className="space-y-2">
              <Label>Selected Product</Label>
              <div className="flex items-center gap-3 p-3 border border-border rounded-[--radius] bg-muted/30">
                <div className="size-12 rounded-md bg-muted overflow-hidden shrink-0">
                  {selectedProduct.thumbnailUrl ? (
                    <img
                      src={selectedProduct.thumbnailUrl}
                      alt={selectedProduct.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="size-full flex items-center justify-center">
                      <ShoppingBag className="size-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {selectedProduct.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ৳{parseInt(selectedProduct.price).toLocaleString()}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedProduct(null)}
                >
                  Change
                </Button>
              </div>
            </div>
          )}

          {/* Deal Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="discount">Discount % (optional)</Label>
              <Input
                id="discount"
                type="number"
                min={1}
                max={99}
                placeholder="e.g. 20"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order">Display Order</Label>
              <Input
                id="order"
                type="number"
                min={0}
                placeholder="0"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dealEndsAt">
              Deal Ends At <span className="text-destructive">*</span>
            </Label>
            <Input
              id="dealEndsAt"
              type="datetime-local"
              value={dealEndsAt}
              onChange={(e) => setDealEndsAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border bg-muted/40 gap-2">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!selectedProduct || !dealEndsAt || addMutation.isPending}
          >
            {addMutation.isPending ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Adding...
              </>
            ) : (
              "Add Deal"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Deal Dialog ───────────────────────────────────────────────

function EditDealDialog({
  deal,
  open,
  onClose,
}: {
  deal: Deal | null;
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [dealEndsAt, setDealEndsAt] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");

  useEffect(() => {
    if (deal) {
      setDiscountPercentage(deal.discountPercentage?.toString() ?? "");
      setDealEndsAt(
        deal.dealEndsAt
          ? new Date(deal.dealEndsAt).toISOString().slice(0, 16)
          : "",
      );
      setDisplayOrder(deal.displayOrder.toString());
    }
  }, [deal]);

  const updateMutation = useMutation({
    mutationFn: (data: {
      dealId: string;
      discountPercentage?: number | null;
      dealEndsAt?: Date;
      displayOrder?: number;
    }) => client.admin.updateDeal(data),
    onSuccess: () => {
      toast.success("Deal updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-deals"] });
      onClose();
    },
    onError: (err: Error) => toast.error(getErrorMessage(err, "updating deal")),
  });

  function handleSave() {
    if (!deal) return;
    updateMutation.mutate({
      dealId: deal.id,
      discountPercentage: discountPercentage
        ? parseInt(discountPercentage)
        : null,
      dealEndsAt: dealEndsAt ? new Date(dealEndsAt) : undefined,
      displayOrder: parseInt(displayOrder) || 0,
    });
  }

  if (!deal) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md gap-0 p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="text-xl font-semibold">Edit Deal</DialogTitle>
          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
            {deal.productName}
          </p>
        </DialogHeader>

        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-discount">Discount %</Label>
              <Input
                id="edit-discount"
                type="number"
                min={1}
                max={99}
                placeholder="e.g. 20"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-order">Display Order</Label>
              <Input
                id="edit-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-endsAt">Deal Ends At</Label>
            <Input
              id="edit-endsAt"
              type="datetime-local"
              value={dealEndsAt}
              onChange={(e) => setDealEndsAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border bg-muted/40 gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────

function DealsPage() {
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editDeal, setEditDeal] = useState<Deal | null>(null);

  const { data: deals = [], isLoading } = useQuery({
    queryKey: ["admin-deals"],
    queryFn: () => client.admin.getDeals(),
  });

  const toggleMutation = useMutation({
    mutationFn: (deal: Deal) =>
      client.admin.updateDeal({ dealId: deal.id, isActive: !deal.isActive }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-deals"] });
    },
    onError: (err: Error) =>
      toast.error(getErrorMessage(err, "toggling deal visibility")),
  });

  const removeMutation = useMutation({
    mutationFn: (dealId: string) => client.admin.removeDeal({ dealId }),
    onSuccess: () => {
      toast.success("Deal removed");
      void queryClient.invalidateQueries({ queryKey: ["admin-deals"] });
    },
    onError: (err: Error) => toast.error(getErrorMessage(err, "removing deal")),
  });

  const existingProductIds = new Set((deals as Deal[]).map((d) => d.productId));

  const activeDeals = (deals as Deal[]).filter(
    (d) => d.isActive && d.dealEndsAt && !isPast(new Date(d.dealEndsAt)),
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6 rounded-xl border border-border bg-card/50 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
                Today&apos;s Deals
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage limited-time deal products shown on the homepage
              </p>
            </div>
            <Button
              onClick={() => setAddOpen(true)}
              className="w-full sm:w-auto"
            >
              <Plus className="size-4 mr-1.5" />
              Add Deal
            </Button>
          </div>

          {/* Stats row */}
          {!isLoading && (deals as Deal[]).length > 0 && (
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <BadgePercent className="size-4" />
                <span>
                  <strong className="text-foreground">
                    {(deals as Deal[]).length}
                  </strong>{" "}
                  total deals
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-4" />
                <span>
                  <strong className="text-foreground">
                    {activeDeals.length}
                  </strong>{" "}
                  live now
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Deals List */}
        <Card className="border-border shadow-sm">
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BadgePercent className="size-4 text-muted-foreground" />
                <CardTitle className="text-lg">Deal Products</CardTitle>
              </div>
              <Badge variant="secondary" className="text-xs">
                {(deals as Deal[]).length} total
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="border border-border rounded-lg p-4 flex gap-4 items-center"
                  >
                    <Skeleton className="size-16 rounded-md shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <div className="flex gap-1">
                      <Skeleton className="size-8 rounded" />
                      <Skeleton className="size-8 rounded" />
                      <Skeleton className="size-8 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (deals as Deal[]).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-muted-foreground">
                <BadgePercent className="size-12 mb-3 opacity-20" />
                <p className="text-sm font-medium">No deals yet</p>
                <p className="text-xs mt-1">
                  Add products to feature in Today&apos;s Deals section
                </p>
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => setAddOpen(true)}
                >
                  <Plus className="size-4 mr-1.5" />
                  Add First Deal
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {(deals as Deal[]).map((deal) => {
                  const expired =
                    deal.dealEndsAt && isPast(new Date(deal.dealEndsAt));
                  return (
                    <div
                      key={deal.id}
                      className="border border-border rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center hover:bg-muted/30 transition-colors"
                    >
                      {/* Product image */}
                      <div className="size-16 rounded-md bg-muted overflow-hidden shrink-0">
                        {deal.thumbnailUrl ? (
                          <img
                            src={deal.thumbnailUrl}
                            alt={deal.productName}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="size-full flex items-center justify-center">
                            <ShoppingBag className="size-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="font-medium text-foreground text-sm truncate max-w-[240px]">
                            {deal.productName}
                          </span>
                          {!deal.isActive && (
                            <Badge variant="outline" className="text-xs">
                              Hidden
                            </Badge>
                          )}
                          {expired && (
                            <Badge variant="destructive" className="text-xs">
                              Expired
                            </Badge>
                          )}
                          {!expired && deal.isActive && (
                            <Badge
                              variant="outline"
                              className="text-xs text-success border-success/50"
                            >
                              Live
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                          <span>
                            ৳{parseInt(deal.price).toLocaleString()}
                            {deal.salePrice && (
                              <span className="text-destructive ml-1">
                                → ৳{parseInt(deal.salePrice).toLocaleString()}
                              </span>
                            )}
                          </span>
                          {deal.discountPercentage && (
                            <span className="text-amber-600 font-medium">
                              {deal.discountPercentage}% off
                            </span>
                          )}
                          {deal.dealEndsAt && (
                            <span className={expired ? "text-destructive" : ""}>
                              {expired ? "Ended" : "Ends"}{" "}
                              {formatDistanceToNow(new Date(deal.dealEndsAt), {
                                addSuffix: true,
                              })}
                              {" · "}
                              {format(
                                new Date(deal.dealEndsAt),
                                "MMM d, h:mm a",
                              )}
                            </span>
                          )}
                          <span>Order: {deal.displayOrder}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => toggleMutation.mutate(deal)}
                          disabled={toggleMutation.isPending}
                          title={deal.isActive ? "Hide" : "Show"}
                        >
                          {deal.isActive ? (
                            <Eye className="size-4" />
                          ) : (
                            <EyeOff className="size-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => setEditDeal(deal)}
                          title="Edit"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => {
                            if (
                              confirm(
                                `Remove "${deal.productName}" from deals?`,
                              )
                            )
                              removeMutation.mutate(deal.id);
                          }}
                          disabled={removeMutation.isPending}
                          title="Remove"
                          className="text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddDealDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        existingProductIds={existingProductIds}
      />

      <EditDealDialog
        deal={editDeal}
        open={!!editDeal}
        onClose={() => setEditDeal(null)}
      />
    </div>
  );
}
