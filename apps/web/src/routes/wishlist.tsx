import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { requireAuth } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProductCard } from "@/components/product/product-card";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
  head: () => ({
    meta: [
      {
        title: "My Wishlist - Saved Products | GhorBazar",
      },
      {
        name: "description",
        content:
          "View and manage your saved building materials products. Quick access to your favorite items and easy checkout.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  beforeLoad: async (opts) => {
    const session = await requireAuth({ context: opts.context });
    return { session };
  },
});

interface WishlistItem {
  id: string;
  productId: string;
  createdAt: Date;
  product: {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string | null;
    price: string;
    salePrice: string | null;
    stockQuantity: number;
    reservedStock: number;
    status: string;
    brand: string | null;
    rating?: string | number | null;
    reviewCount?: string | number | null;
    vendorName?: string;
  };
}

function WishlistPage() {
  // Fetch wishlist
  const { data: wishlistData, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      return await client.wishlist.getWishlist();
    },
  });

  const wishlistItems = (wishlistData?.wishlist ?? []) as WishlistItem[];

  const getAvailableStock = (item: WishlistItem) => {
    return item.product.stockQuantity - item.product.reservedStock;
  };

  // Calculate discount percentage
  const getDiscountPercentage = (price: string, salePrice: string | null) => {
    if (!salePrice) return null;
    const priceNum = parseFloat(price);
    const salePriceNum = parseFloat(salePrice);
    return Math.round(((priceNum - salePriceNum) / priceNum) * 100);
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link to="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-foreground">Wishlist</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            My Wishlist
          </h1>
          <p className="text-muted-foreground mt-1">
            {wishlistItems.length > 0
              ? `${wishlistItems.length} ${wishlistItems.length === 1 ? "item" : "items"} saved`
              : "Your wishlist is empty"}
          </p>
        </div>

        {/* Wishlist Content */}
        <Card>
          <CardHeader>
            <CardTitle>Saved Products</CardTitle>
            <CardDescription>
              Products you&apos;ve saved for later
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground">Loading wishlist...</div>
              </div>
            ) : wishlistItems.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="mx-auto h-12 w-12 text-muted-foreground/50"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-foreground">
                  Your wishlist is empty
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start adding products you love!
                </p>
                <Link
                  to="/products/all"
                  search={{
                    page: 1,
                    limit: 20,
                    sortBy: "createdAt",
                    sortOrder: "desc",
                  }}
                  className={buttonVariants({ className: "mt-4" })}
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {wishlistItems.map((item) => {
                  const availableStock = getAvailableStock(item);
                  const discountPercentage = getDiscountPercentage(
                    item.product.price,
                    item.product.salePrice,
                  );

                  return (
                    <ProductCard
                      key={item.id}
                      id={item.product.id}
                      name={item.product.name}
                      slug={item.product.slug}
                      imageUrl={item.product.thumbnailUrl}
                      price={item.product.price}
                      salePrice={item.product.salePrice}
                      rating={Number(item.product.rating) || 0}
                      reviewCount={Number(item.product.reviewCount) || 0}
                      discountPercentage={discountPercentage}
                      vendorName={item.product.vendorName}
                      stockQuantity={availableStock}
                    />
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
