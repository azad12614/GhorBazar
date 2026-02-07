import { useState, useEffect } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  Search,
  SlidersHorizontal,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "./product-card";
import { ProductFilters } from "./product-filters";
import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";

interface FilterState {
  categoryId?: string;
  subcategoryId?: string;
  brand?: string;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  freeShipping?: boolean;
  inStock?: boolean;
  onSale?: boolean;
}

export function AllProductsPage() {
  const navigate = useNavigate({ from: "/products/all" });
  const searchParams = useSearch({ from: "/products/all" });

  const [showFilters, setShowFilters] = useState(false);
  const initialSearch = searchParams?.search ?? "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Load recent searches from localStorage on client side only
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("recentSearches");
      if (saved) {
        setRecentSearches(JSON.parse(saved) as string[]);
      }
    }
  }, []);

  // Sync search query with URL params
  useEffect(() => {
    const search = searchParams?.search ?? "";
    setSearchQuery(search);
    setDebouncedSearch(search);
  }, [searchParams?.search]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const currentPage = searchParams?.page ?? 1;
  const itemsPerPage = 20;
  const sortBy = (searchParams?.sortBy ?? "createdAt") as
    | "price"
    | "createdAt"
    | "popularity"
    | "rating";
  const sortOrder = (searchParams?.sortOrder ?? "desc") as "asc" | "desc";

  const filters: FilterState = {
    categoryId: searchParams?.categoryId,
    subcategoryId: searchParams?.subcategoryId,
    brand: searchParams?.brand,
    priceMin: searchParams?.priceMin,
    priceMax: searchParams?.priceMax,
    rating: searchParams?.rating,
    freeShipping: searchParams?.freeShipping,
    inStock: searchParams?.inStock,
    onSale: searchParams?.onSale,
  };

  // Fetch products from API with server-side filtering, sorting, and pagination
  const { data, isLoading } = useQuery(
    orpc.homepage.getAllProducts.queryOptions({
      input: {
        page: currentPage,
        limit: itemsPerPage,
        categoryId: filters.categoryId,
        subcategoryId: filters.subcategoryId,
        priceMin: filters.priceMin,
        priceMax: filters.priceMax,
        rating: filters.rating,
        inStock: filters.inStock,
        onSale: filters.onSale,
        sortBy,
        sortOrder,
        search: debouncedSearch || undefined,
      },
    }),
  );

  const currentProducts = data?.products || [];
  const pagination = data?.pagination || {
    totalCount: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: itemsPerPage,
    hasNextPage: false,
    hasPreviousPage: false,
  };

  const totalPages = pagination.totalPages;
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
  const endIndex = Math.min(
    startIndex + pagination.pageSize,
    pagination.totalCount,
  );

  const handleFilterChange = (newFilters: FilterState) => {
    void navigate({
      search: (prev) => {
        // Start with non-filter params (page, limit, sortBy, sortOrder, search)
        const base = {
          page: 1, // Reset to page 1 when filters change
          limit: prev.limit,
          sortBy: prev.sortBy,
          sortOrder: prev.sortOrder,
          search: prev.search,
        };

        // Add only non-undefined filter values
        const filters = Object.fromEntries(
          Object.entries(newFilters).filter(
            ([_, v]) => v !== undefined && v !== null && v !== "",
          ),
        );

        return { ...base, ...filters };
      },
    });
  };

  const handleClearAll = () => {
    // Atomic clear - navigate to base URL preserving only core params
    void navigate({
      search: (prev) => ({
        page: 1,
        limit: prev.limit,
        sortBy: prev.sortBy,
        sortOrder: prev.sortOrder,
        // Explicitly do NOT include search or any filter params
      }),
    });
  };

  const handlePageChange = (page: number) => {
    void navigate({
      search: (prev) => ({ ...prev, page }),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSortChange = (newSortBy: string) => {
    const [sort, order] = newSortBy.split("_");
    void navigate({
      search: (prev) => ({
        ...prev,
        sortBy: sort as "price" | "createdAt" | "popularity",
        sortOrder: order as "asc" | "desc",
        page: 1,
      }),
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Save to recent searches
      const updated = [
        searchQuery,
        ...recentSearches.filter((s) => s !== searchQuery),
      ].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("recentSearches", JSON.stringify(updated));
    }
    void navigate({
      search: (prev) => ({
        ...prev,
        search: searchQuery,
        page: 1,
      }),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6 lg:py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-6">
          <a href="/" className="hover:text-foreground">
            Home
          </a>{" "}
          / <span className="text-foreground">Products</span>
        </div>

        {/* Search Bar - Mobile */}
        <form onSubmit={handleSearch} className="md:hidden mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </form>

        <div className="flex gap-6">
          {/* Filters Sidebar - Desktop */}
          <div className="hidden md:block w-64 shrink-0">
            <ProductFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearAll={handleClearAll}
              isOpen={true}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </Button>
                <p className="text-sm text-muted-foreground">
                  {isLoading ? (
                    "Loading..."
                  ) : (
                    <>
                      Showing{" "}
                      <span className="font-medium text-foreground">
                        {startIndex + 1}-{endIndex}
                      </span>{" "}
                      of{" "}
                      <span className="font-medium text-foreground">
                        {pagination.totalCount}
                      </span>{" "}
                      products
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Sort Dropdown */}
                <select
                  value={`${sortBy}_${sortOrder}`}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="flex-1 sm:flex-none h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  <option value="createdAt_desc">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="popularity_desc">Most Popular</option>
                </select>

                {/* View Toggle - Desktop */}
                <div className="hidden sm:flex items-center gap-1 border border-input rounded-md p-1">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Mobile Filters Drawer */}
            {showFilters && (
              <div className="md:hidden mb-6">
                <ProductFilters
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onClearAll={handleClearAll}
                  isOpen={showFilters}
                  onClose={() => setShowFilters(false)}
                />
              </div>
            )}

            {/* Products Grid */}
            {isLoading ? (
              <div
                className={`grid gap-4 mb-8 ${
                  viewMode === "grid"
                    ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                    : "grid-cols-1"
                }`}
              >
                {[...Array(itemsPerPage)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-muted rounded-lg h-80 animate-pulse"
                  />
                ))}
              </div>
            ) : currentProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-lg text-muted-foreground">
                  No products found matching your criteria.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    void navigate({
                      search: {
                        page: 1,
                        limit: 20,
                        sortBy: "createdAt",
                        sortOrder: "desc",
                      },
                    });
                    setSearchQuery("");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div
                className={`grid gap-4 mb-8 ${
                  viewMode === "grid"
                    ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                    : "grid-cols-1"
                }`}
              >
                {currentProducts.map(
                  (product: {
                    id: string;
                    name: string;
                    slug: string;
                    thumbnailUrl: string | null;
                    price: number;
                    salePrice: number | null;
                    rating: string | null;
                    reviewCount: number;
                    stockQuantity?: number;
                    vendorName?: string;
                  }) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      name={product.name}
                      slug={product.slug}
                      imageUrl={product.thumbnailUrl || ""}
                      price={String(product.price)}
                      salePrice={
                        product.salePrice ? String(product.salePrice) : null
                      }
                      rating={
                        product.rating ? parseFloat(product.rating) : undefined
                      }
                      reviewCount={product.reviewCount || undefined}
                      vendorName={product.vendorName || undefined}
                      stockQuantity={product.stockQuantity}
                    />
                  ),
                )}
              </div>
            )}

            {/* Pagination */}
            {!isLoading && totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  Page {pagination.currentPage} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={!pagination.hasPreviousPage}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  {/* Page Numbers */}
                  <div className="hidden sm:flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum;
                      const current = pagination.currentPage;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (current <= 3) {
                        pageNum = i + 1;
                      } else if (current >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = current - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={current === pageNum ? "default" : "outline"}
                          size="sm"
                          className="w-9 h-9"
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
