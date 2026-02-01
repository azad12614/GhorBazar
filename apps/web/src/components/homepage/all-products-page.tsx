import { useState, useMemo, useEffect } from "react";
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
import { allMockProducts } from "./all-mock-products";

interface FilterState {
  categoryId?: string;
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
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const saved = localStorage.getItem("recentSearches");
    return saved ? (JSON.parse(saved) as string[]) : [];
  });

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
  const sortBy = searchParams?.sortBy ?? "createdAt";
  const sortOrder = searchParams?.sortOrder ?? "desc";

  const filters: FilterState = {
    categoryId: searchParams?.categoryId,
    brand: searchParams?.brand,
    priceMin: searchParams?.priceMin,
    priceMax: searchParams?.priceMax,
    rating: searchParams?.rating,
    freeShipping: searchParams?.freeShipping,
    inStock: searchParams?.inStock,
    onSale: searchParams?.onSale,
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let products = [...allMockProducts];

    // Search filter (using debounced search)
    if (debouncedSearch) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          p.brand?.toLowerCase().includes(debouncedSearch.toLowerCase()),
      );
    }

    // Category filter
    if (filters.categoryId) {
      products = products.filter((p) => p.categoryId === filters.categoryId);
    }

    // Brand filter
    if (filters.brand) {
      products = products.filter((p) => p.brand === filters.brand);
    }

    // Price filter
    if (filters.priceMin !== undefined) {
      products = products.filter((p) => Number(p.price) >= filters.priceMin!);
    }
    if (filters.priceMax !== undefined) {
      products = products.filter((p) => Number(p.price) <= filters.priceMax!);
    }

    // Rating filter
    if (filters.rating) {
      products = products.filter((p) => Number(p.rating) >= filters.rating!);
    }

    // Quick filters
    if (filters.freeShipping) {
      products = products.filter((p) => p.isFreeShipping);
    }
    if (filters.inStock) {
      products = products.filter((p) => p.stockQuantity > 0);
    }
    if (filters.onSale) {
      products = products.filter((p) => p.salePrice !== null);
    }

    // Sorting
    products.sort((a, b) => {
      let comparison = 0;
      if (sortBy === "price") {
        comparison = Number(a.price) - Number(b.price);
      } else if (sortBy === "popularity") {
        comparison = b.reviewCount - a.reviewCount;
      } else {
        // createdAt - newer products have higher IDs
        comparison =
          Number(b.id.replace("p", "")) - Number(a.id.replace("p", ""));
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return products;
  }, [debouncedSearch, filters, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const handleFilterChange = (newFilters: FilterState) => {
    // Remove undefined values to prevent them from staying in URL
    const cleanFilters = Object.fromEntries(
      Object.entries(newFilters).filter(([_, v]) => v !== undefined),
    );

    navigate({
      search: (prev) => ({
        ...prev,
        ...cleanFilters,
        page: 1, // Reset to page 1 when filters change
      }),
    });
  };

  const handlePageChange = (page: number) => {
    navigate({
      search: (prev) => ({ ...prev, page }),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSortChange = (newSortBy: string) => {
    const [sort, order] = newSortBy.split("_");
    navigate({
      search: (prev) => ({
        ...prev,
        sortBy: sort,
        sortOrder: order,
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
    navigate({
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
                  Showing{" "}
                  <span className="font-medium text-foreground">
                    {startIndex + 1}-
                    {Math.min(endIndex, filteredProducts.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-foreground">
                    {filteredProducts.length}
                  </span>{" "}
                  products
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
                  isOpen={showFilters}
                  onClose={() => setShowFilters(false)}
                />
              </div>
            )}

            {/* Products Grid */}
            <div
              className={`grid gap-4 mb-8 ${
                viewMode === "grid"
                  ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                  : "grid-cols-1"
              }`}
            >
              {currentProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  imageUrl={product.imageUrl}
                  price={product.price}
                  salePrice={product.salePrice}
                  rating={Number(product.rating)}
                  reviewCount={product.reviewCount}
                  stockQuantity={product.stockQuantity}
                  discountPercentage={product.discountPercentage}
                  isFreeShipping={product.isFreeShipping}
                  isPlatformChoice={product.isPlatformChoice}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  {/* Page Numbers */}
                  <div className="hidden sm:flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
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
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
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
