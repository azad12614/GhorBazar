import { useState } from "react";
import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Flame, Trophy } from "lucide-react";
import { ProductCard } from "../product/product-card";
import { cn } from "@/lib/utils";

type Tab = "trending" | "alltime";

const TABS: {
  id: Tab;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    id: "trending",
    label: "Trending Now",
    icon: Flame,
    description: "Hot products in the last 30 days",
  },
  {
    id: "alltime",
    label: "All-Time Best",
    icon: Trophy,
    description: "Consistently top-rated products",
  },
];

interface PopularProduct {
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
}

export function PopularProducts() {
  const [activeTab, setActiveTab] = useState<Tab>("trending");

  const { data: trending = [], isLoading: trendingLoading } = useQuery(
    orpc.homepage.getTrendingProducts.queryOptions({ input: { limit: 10 } }),
  );

  const { data: allTime = [], isLoading: allTimeLoading } = useQuery(
    orpc.homepage.getAllTimeBestsellers.queryOptions({ input: { limit: 10 } }),
  );

  const products = (
    activeTab === "trending" ? trending : allTime
  ) as PopularProduct[];
  const isLoading = activeTab === "trending" ? trendingLoading : allTimeLoading;

  return (
    <section className="py-6 md:py-8">
      <div className="container max-w-[1400px] mx-auto px-4 lg:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 md:mb-6 gap-3">
          <div className="flex flex-col gap-3">
            <h2 className="text-xl md:text-2xl font-bold">Popular Products</h2>

            {/* Tab switcher */}
            <div className="flex items-center gap-1 p-1 bg-muted rounded-lg w-fit">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-3.5",
                        isActive && tab.id === "trending" && "text-orange-500",
                        isActive && tab.id === "alltime" && "text-amber-500",
                      )}
                    />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <a
            href="/products"
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm font-medium group w-fit"
          >
            View All
            <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Products grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg h-64 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            {activeTab === "trending" ? (
              <Flame className="size-10 mb-3 opacity-20" />
            ) : (
              <Trophy className="size-10 mb-3 opacity-20" />
            )}
            <p className="text-sm">No products yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                imageUrl={p.thumbnailUrl || ""}
                price={p.price}
                salePrice={p.salePrice}
                stockQuantity={p.stockQuantity}
                rating={p.rating ? parseFloat(p.rating) : undefined}
                reviewCount={p.reviewCount || undefined}
                vendorName={p.vendorName || undefined}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
