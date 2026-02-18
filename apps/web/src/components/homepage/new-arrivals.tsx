import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "../product/product-card";

export function NewArrivals() {
  const { data: productsData, isLoading } = useQuery(
    orpc.homepage.getNewArrivals.queryOptions({ input: { limit: 5 } }),
  );

  const products = productsData || [];

  return (
    <section className="py-6 md:py-8">
      <div className="container max-w-[1400px] mx-auto px-4 lg:px-6">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold">New Arrivals</h2>
          <a
            href="/products?sortBy=createdAt&sortOrder=desc"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground group"
          >
            View All
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                imageUrl={product.thumbnailUrl || ""}
                price={product.price}
                salePrice={product.salePrice}
                rating={product.rating ? parseFloat(product.rating) : undefined}
                reviewCount={product.reviewCount || undefined}
                vendorName={product.vendorName || undefined}
                stockQuantity={product.stockQuantity}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
