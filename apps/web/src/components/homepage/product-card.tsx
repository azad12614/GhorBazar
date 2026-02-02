import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { client } from "@/utils/orpc";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import { addToGuestCart } from "@/utils/guest-cart";

interface ProductCardProps {
  id: string;
  name: string;
  slug?: string;
  imageUrl: string | null;
  price: string;
  salePrice?: string | null;
  rating?: number;
  reviewCount?: number;
  discountPercentage?: number | null;
  isFreeShipping?: boolean;
  isPlatformChoice?: boolean;
  vendorName?: string;
  stockQuantity?: number;
}

export function ProductCard({
  id,
  name,
  slug,
  imageUrl,
  price,
  salePrice,
  rating = 4.5,
  reviewCount = 0,
  discountPercentage,
  isFreeShipping,
  isPlatformChoice,
  vendorName,
  stockQuantity = 0,
}: ProductCardProps) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  const effectivePrice = salePrice || price;
  const hasDiscount = !!salePrice && salePrice !== price;
  const isOutOfStock = stockQuantity === 0;

  // Generate slug from name if not provided (for mock data)
  const productSlug = slug || name.toLowerCase().replace(/\s+/g, "-");

  // Check if product is in wishlist
  const { data: wishlistStatus } = useQuery({
    queryKey: ["wishlist", "status", id],
    queryFn: async () => await client.wishlist.isInWishlist({ productId: id }),
    enabled: !!session?.user,
  });

  // Update local state when wishlist status changes
  useEffect(() => {
    if (wishlistStatus) {
      setIsWishlisted(wishlistStatus.inWishlist);
    }
  }, [wishlistStatus]);

  // Format price with commas for Bangladeshi Taka
  const formatPrice = (p: string) => {
    return parseInt(p).toLocaleString("en-BD");
  };

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      return await client.cart.addItem({
        productId: id,
        quantity: 1,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success(`${name} added to cart!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add to cart");
    },
  });

  // Toggle wishlist mutation
  const toggleWishlistMutation = useMutation({
    mutationFn: async () => {
      return await client.wishlist.toggleWishlist({ productId: id });
    },
    onSuccess: (result) => {
      setIsWishlisted(result.inWishlist);
      toast.success(
        result.inWishlist ? "Added to wishlist" : "Removed from wishlist",
      );
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      void queryClient.invalidateQueries({ queryKey: ["wishlist", "count"] });
      void queryClient.invalidateQueries({
        queryKey: ["wishlist", "status", id],
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update wishlist");
    },
  });

  const addToCart = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Check if user is authenticated
    if (!session?.user) {
      // Add to guest cart
      addToGuestCart({
        productId: id,
        name,
        price: effectivePrice,
        thumbnailUrl: imageUrl,
        quantity: 1,
        vendorName,
      });
      toast.success(`${name} added to cart!`);
      return;
    }

    addToCartMutation.mutate();
  };

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      toast.error("Please login to add to wishlist");
      return;
    }

    toggleWishlistMutation.mutate();
  };

  return (
    <Card className="group relative pt-0 overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 bg-card border border-border/50 rounded-xl flex flex-col h-full">
      <div
        className="relative aspect-square overflow-hidden bg-muted shrink-0 rounded-t-xl"
        onMouseEnter={() => setShowQuickView(true)}
        onMouseLeave={() => setShowQuickView(false)}
      >
        {/* Discount Badge */}
        {discountPercentage && (
          <div className="absolute top-2 left-2 z-10 bg-red-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-md">
            -{discountPercentage}%
          </div>
        )}

        {/* Sale Badge */}
        {hasDiscount && (
          <div className="absolute top-10 left-2 z-10 bg-orange-500 text-white px-2 py-0.5 rounded-md text-[10px] font-semibold shadow-md">
            Sale
          </div>
        )}

        {/* Platform Choice Badge */}
        {isPlatformChoice && (
          <div className="absolute bottom-2 left-2 z-10 bg-primary text-primary-foreground px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm">
            GhorBazar Choice
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center">
            <span className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg font-bold shadow-lg">
              Out of Stock
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={toggleWishlist}
          disabled={toggleWishlistMutation.isPending}
          className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-card/90 flex items-center justify-center hover:bg-card transition-colors shadow-md hover:shadow-lg disabled:opacity-50"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-4 h-4 transition-all ${isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"}`}
          />
        </button>

        {/* Quick View Button */}
        {showQuickView && !isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center z-5">
            <Link to="/products/$productSlug" params={{ productSlug }}>
              <Button
                variant="secondary"
                size="sm"
                className="bg-card/95 hover:bg-card text-foreground shadow-xl gap-2 rounded-lg"
              >
                <Eye className="w-4 h-4" />
                Quick View
              </Button>
            </Link>
          </div>
        )}

        {/* Product Image */}
        <Link
          to="/products/$productSlug"
          params={{ productSlug }}
          className="block w-full h-full mt-0"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
        </Link>
      </div>

      <CardContent className="p-3 md:p-4 space-y-2 md:space-y-3 flex-1 flex flex-col">
        {/* Product Name */}
        <Link
          to="/products/$productSlug"
          params={{ productSlug }}
          className="text-left w-full"
        >
          <h3 className="font-semibold text-xs md:text-sm line-clamp-2 hover:text-primary transition-colors leading-tight min-h-[2.5rem]">
            {name}
          </h3>
        </Link>

        {/* Rating */}
        {rating > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 md:w-3.5 md:h-3.5 ${
                    i < Math.floor(rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-muted text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] md:text-xs text-muted-foreground">
              {rating.toFixed(1)} ({reviewCount.toLocaleString()})
            </span>
          </div>
        )}

        {/* Vendor Name */}
        {vendorName && (
          <p className="text-[10px] md:text-xs text-muted-foreground truncate">
            by{" "}
            <span className="text-primary/80 hover:text-primary">
              {vendorName}
            </span>
          </p>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-base md:text-lg font-bold text-primary">
            ৳{formatPrice(effectivePrice)}
          </span>
          {hasDiscount && (
            <span className="text-xs md:text-sm text-muted-foreground/70 line-through decoration-destructive/50">
              ৳{formatPrice(price)}
            </span>
          )}
        </div>

        {/* Free Shipping Badge */}
        {isFreeShipping && (
          <div className="text-[10px] md:text-xs text-success font-medium flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-success/20 flex items-center justify-center text-[8px]">
              ✓
            </span>
            Free Shipping
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1 mt-auto">
          <Button
            size="sm"
            onClick={(e) => addToCart(e)}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-xs md:text-sm h-8 md:h-9 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            disabled={isOutOfStock || addToCartMutation.isPending}
          >
            <ShoppingCart className="w-3 h-3 md:w-4 md:h-4 mr-1" />
            {addToCartMutation.isPending ? "Adding..." : "Add"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 border-primary text-primary hover:bg-primary hover:text-primary-foreground text-xs md:text-sm h-8 md:h-9 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            disabled={isOutOfStock}
          >
            Buy
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
