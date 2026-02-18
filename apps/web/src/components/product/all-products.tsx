import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Grid, List, X, ChevronRight } from "lucide-react";
import { ProductsGrid } from "./products-grid";
import { Pagination } from "./pagination";
import { ProductFilters } from "./product-filters";
import { SortOptions } from "./sort-options";
import { Button } from "@/components/ui/button";

interface AllProductsProps {
  data?: {
    products: {
      id: string;
      name: string;
      description: string | null;
      basePrice: string;
      salePrice: string | null;
      discountPercentage: string | null;
      imageUrl: string | null;
      stock: number;
      category: { id: string; name: string };
      subcategory: { id: string; name: string } | null;
    }[];
    pagination: {
      totalCount: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
  isLoading: boolean;
  search: {
    page: number;
    limit: number;
    sortBy: "price" | "createdAt" | "popularity";
    sortOrder: "asc" | "desc";
    categoryId?: string;
    subcategoryId?: string;
    priceMin?: number;
    priceMax?: number;
    rating?: number;
    inStock?: boolean;
    onSale?: boolean;
    search?: string;
  };
}

export function AllProducts({ data, isLoading, search }: AllProductsProps) {
  const [showFilters, setShowFilters] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const activeFiltersCount = [
    search.categoryId,
    search.subcategoryId,
    search.priceMin,
    search.priceMax,
    search.rating,
    search.inStock,
    search.onSale,
    search.search,
  ].filter(Boolean).length;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumbs */}
      <div className="bg-muted/50 border-b">
        <div className="container py-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Products</span>
            {search.categoryId && data?.products[0]?.category && (
              <>
                <ChevronRight className="h-4 w-4" />
                <span className="text-foreground">
                  {data.products[0].category.name}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <aside
            className={`lg:w-[250px] flex-shrink-0 ${showFilters ? "block" : "hidden lg:block"}`}
          >
            <div className="sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Filters</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <ProductFilters
                filters={search}
                onFilterChange={(_f) => {
                  /* read-only view */
                }}
              />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Header with results count and controls */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                </Button>
                {data && (
                  <p className="text-sm text-muted-foreground">
                    Showing{" "}
                    <span className="font-medium text-foreground">
                      {(data.pagination.currentPage - 1) *
                        data.pagination.pageSize +
                        1}
                    </span>{" "}
                    -{" "}
                    <span className="font-medium text-foreground">
                      {Math.min(
                        data.pagination.currentPage * data.pagination.pageSize,
                        data.pagination.totalCount,
                      )}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-foreground">
                      {data.pagination.totalCount}
                    </span>{" "}
                    products
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Sort Options */}
                <SortOptions
                  sortBy={search.sortBy}
                  sortOrder={search.sortOrder}
                />

                {/* View Mode Toggle (Desktop only) */}
                <div className="hidden md:flex items-center border rounded-md">
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="rounded-r-none"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-l-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-4 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">Active filters:</span>
                {search.search && (
                  <Link
                    to="/products"
                    search={{ ...search, search: undefined }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-background border rounded-md hover:bg-destructive/10"
                  >
                    Search: {search.search}
                    <X className="h-3 w-3" />
                  </Link>
                )}
                {search.onSale && (
                  <Link
                    to="/products"
                    search={{ ...search, onSale: undefined }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-background border rounded-md hover:bg-destructive/10"
                  >
                    On Sale
                    <X className="h-3 w-3" />
                  </Link>
                )}
                {search.inStock && (
                  <Link
                    to="/products"
                    search={{ ...search, inStock: undefined }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-background border rounded-md hover:bg-destructive/10"
                  >
                    In Stock
                    <X className="h-3 w-3" />
                  </Link>
                )}
                {(search.priceMin || search.priceMax) && (
                  <Link
                    to="/products"
                    search={{
                      ...search,
                      priceMin: undefined,
                      priceMax: undefined,
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-background border rounded-md hover:bg-destructive/10"
                  >
                    Price: ৳{search.priceMin || 0} - ৳{search.priceMax || "∞"}
                    <X className="h-3 w-3" />
                  </Link>
                )}
                <Link
                  to="/products"
                  search={{
                    page: 1,
                    limit: search.limit,
                    sortBy: search.sortBy,
                    sortOrder: search.sortOrder,
                  }}
                  className="ml-auto text-sm text-primary hover:underline"
                >
                  Clear all
                </Link>
              </div>
            )}

            {/* Products Grid */}
            <ProductsGrid
              products={(data?.products ?? []).map((p) => ({
                id: p.id,
                name: p.name,
                slug: p.id,
                thumbnailUrl: p.imageUrl,
                price: p.basePrice,
                salePrice: p.salePrice,
                stockQuantity: p.stock,
                discountPercentage: p.discountPercentage
                  ? parseFloat(p.discountPercentage)
                  : null,
              }))}
              isLoading={isLoading}
              viewMode={viewMode}
            />

            {/* Pagination */}
            {data && (
              <div className="mt-8">
                <Pagination
                  currentPage={data.pagination.currentPage}
                  totalPages={data.pagination.totalPages}
                  totalCount={data.pagination.totalCount}
                  pageSize={data.pagination.pageSize}
                  onPageChange={(_page) => scrollToTop()}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
