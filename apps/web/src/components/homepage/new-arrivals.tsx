import { ArrowRight } from "lucide-react";
import { ProductCard } from "./product-card";
import { mockNewArrivals } from "./mock-data-construction";

export function NewArrivals() {
  const products = mockNewArrivals;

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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
          {products.slice(0, 5).map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              slug={product.slug}
              imageUrl={product.imageUrl}
              price={product.price}
              salePrice={product.salePrice}
              rating={product.rating}
              reviewCount={product.reviewCount}
              stockQuantity={product.stockQuantity}
              discountPercentage={product.discountPercentage}
              isFreeShipping={product.isFreeShipping}
              isPlatformChoice={product.isPlatformChoice}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
