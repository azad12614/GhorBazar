import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { CountdownTimer } from "./countdown-timer";
import { ProductCard } from "../product/product-card";

interface FeaturedProduct {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  price: string;
  salePrice: string | null;
  stockQuantity: number;
  rating: string | null;
  reviewCount: number | null;
  vendorName: string | null;
  discountPercentage: string | null;
  dealEndsAt: Date | null;
}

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
  const { data: productsData, isLoading } = useQuery(
    orpc.homepage.getFeaturedProducts.queryOptions({
      input: { type, limit: 5 },
    }),
  );

  const products = (productsData || []) as FeaturedProduct[];

  // Get deal end time - deals end at midnight every day
  const getMidnight = () => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    return midnight;
  };

  const dealEndsAt = showCountdown ? getMidnight() : null;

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
                stockQuantity={product.stockQuantity}
                rating={product.rating ? parseFloat(product.rating) : undefined}
                reviewCount={product.reviewCount || undefined}
                vendorName={product.vendorName || undefined}
                discountPercentage={
                  product.discountPercentage
                    ? parseFloat(product.discountPercentage)
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
