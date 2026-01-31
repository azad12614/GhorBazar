import { ProductCard } from "./product-card";
import { Skeleton } from "@/components/ui/skeleton";

interface Product {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  price: string;
  salePrice?: string | null;
  stockQuantity?: number;
  discountPercentage?: number | null;
}

interface ProductsGridProps {
  products: Product[];
  isLoading?: boolean;
  viewMode?: "grid" | "list";
  columns?: { mobile: number; tablet: number; desktop: number };
}

export function ProductsGrid({
  products,
  isLoading = false,
  viewMode = "grid",
  columns = { mobile: 2, tablet: 3, desktop: 4 },
}: ProductsGridProps) {
  if (isLoading) {
    return (
      <div
        className={`grid gap-4 ${
          viewMode === "grid"
            ? `grid-cols-${columns.mobile} md:grid-cols-${columns.tablet} lg:grid-cols-${columns.desktop}`
            : "grid-cols-1"
        }`}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-lg font-semibold mb-2">No products found</h3>
        <p className="text-muted-foreground text-sm">
          Try adjusting your filters or search query
        </p>
      </div>
    );
  }

  const gridClass =
    viewMode === "grid"
      ? `grid-cols-2 md:grid-cols-3 lg:grid-cols-${columns.desktop}`
      : "grid-cols-1";

  return (
    <div className={`grid gap-4 ${gridClass}`}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          id={product.id}
          name={product.name}
          slug={product.slug}
          imageUrl={product.thumbnailUrl}
          price={product.price}
          salePrice={product.salePrice}
          stockQuantity={product.stockQuantity}
          discountPercentage={product.discountPercentage}
        />
      ))}
    </div>
  );
}
