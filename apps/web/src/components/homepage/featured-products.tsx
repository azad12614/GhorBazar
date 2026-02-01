import { ArrowRight } from "lucide-react";
import { ProductCard } from "./product-card";
import { CountdownTimer } from "./countdown-timer";
import { mockDeals, mockFeatured, mockPopular } from "./mock-data-construction";

interface FeaturedProductsProps {
  type: "featured" | "popular" | "deal";
  title: string;
  showCountdown?: boolean;
}

export function FeaturedProducts({
  type,
  title,
  showCountdown = false,
}: FeaturedProductsProps) {
  // Use mock data based on type
  const getProducts = () => {
    switch (type) {
      case "deal":
        return mockDeals;
      case "featured":
        return mockFeatured;
      case "popular":
        return mockPopular;
      default:
        return mockFeatured;
    }
  };

  const products = getProducts();

  // Deal ends in 10 hours for countdown - use useMemo to keep stable reference
  const dealEndsAt = showCountdown
    ? new Date(Date.now() + 10 * 60 * 60 * 1000)
    : null;

  return (
    <section className="py-6 md:py-8">
      <div className="container max-w-[1400px] mx-auto px-4 lg:px-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 md:mb-6 gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <h2 className="text-xl md:text-2xl font-bold">{title}</h2>
            {showCountdown && (
              <div className="flex items-center gap-2">
                <span className="text-xs md:text-sm text-muted-foreground">
                  Ends in:
                </span>
                <CountdownTimer targetDate={dealEndsAt} />
              </div>
            )}
          </div>
          <a
            href="/products"
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm font-medium group w-fit"
          >
            View All
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
