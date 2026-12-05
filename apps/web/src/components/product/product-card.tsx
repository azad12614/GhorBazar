import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star, Eye, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { client } from "@/utils/orpc";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/utils/error";
import {
  addToGuestCart,
  getGuestCart,
  updateGuestCartQuantity,
} from "@/utils/guest-cart";
import { z } from "zod";

// Only the parts the optimistic updates read. Other fields pass through.
const cachedCartSchema = z.looseObject({
  cart: z.looseObject({
    items: z.array(
      z.looseObject({
        quantity: z.number(),
        product: z.looseObject({ id: z.string() }),
      }),
    ),
  }),
});

type ProductCardProps = {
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
  minimumOrderQuantity?: number;
};

export function ProductCard({
  id,
  name,
  slug,
  imageUrl,
  price,
  salePrice,
  rating = 0,
  reviewCount = 0,
  discountPercentage,
  isFreeShipping,
  isPlatformChoice,
  vendorName,
  stockQuantity = 0,
  minimumOrderQuantity = 1,
}: ProductCardProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  const [guestCartQuantity, setGuestCartQuantity] = useState(0);
  const [quantityInput, setQuantityInput] = useState<string>("");
  const effectivePrice = salePrice || price;
  const hasDiscount = !!salePrice && salePrice !== price;
  const isOutOfStock = stockQuantity === 0;

  // Generate slug from name if not provided (for mock data)
  const productSlug = slug || name.toLowerCase().replace(/\s+/g, "-");

  // Fetch cart data for authenticated users
  const { data: cartData } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => await client.cart.getCart(),
    enabled: !!session?.user,
  });

  // Get quantity of this product in cart
  const cartItem = cartData?.cart?.items.find((item) => item.product.id === id);
  const cartQuantity = cartItem?.quantity || 0;

  // Load guest cart quantity
  useEffect(() => {
    if (!session?.user) {
      const guestCart = getGuestCart();
      const guestItem = guestCart.find((item) => item.productId === id);
      setGuestCartQuantity(guestItem?.quantity || 0);
    }

    // Listen for guest cart updates
    const handleGuestCartUpdate = () => {
      const guestCart = getGuestCart();
      const guestItem = guestCart.find((item) => item.productId === id);
      setGuestCartQuantity(guestItem?.quantity || 0);
    };

    window.addEventListener("guestCartUpdated", handleGuestCartUpdate);
    return () =>
      window.removeEventListener("guestCartUpdated", handleGuestCartUpdate);
  }, [id, session?.user]);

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

  // Add to cart mutation with optimistic update
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      return await client.cart.addItem({
        productId: id,
        quantity: minimumOrderQuantity,
      });
    },
    onMutate: async () => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["cart"] });

      // Snapshot the previous value
      const previousCart = queryClient.getQueryData(["cart"]);

      // Optimistically update to the new value
      queryClient.setQueryData(["cart"], (old: unknown) => {
        const oldCart = cachedCartSchema.safeParse(old).data;
        if (!oldCart) return old;

        // Create optimistic cart item
        const newItem = {
          id: `temp-${Date.now()}`,
          quantity: minimumOrderQuantity,
          product: {
            id,
            name,
            thumbnailUrl: imageUrl,
            price: effectivePrice,
            salePrice,
          },
          currentPrice: effectivePrice,
          isAvailable: true,
          availableStock: stockQuantity,
          vendorName,
        };

        return {
          ...oldCart,
          cart: {
            ...oldCart.cart,
            items: [...oldCart.cart.items, newItem],
          },
        };
      });

      // Show success toast immediately
      toast.success(`${name} added to cart!`);

      // Return context with previous value
      return { previousCart };
    },
    onError: (error: Error, _variables, context) => {
      // Rollback on error
      queryClient.setQueryData(["cart"], context?.previousCart);
      toast.error(getErrorMessage(error, "adding item to cart"));
    },
    onSettled: () => {
      // Refetch to ensure we have the correct data
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  // Update cart quantity mutation with optimistic update
  const updateQuantityMutation = useMutation({
    mutationFn: async ({ quantity }: { quantity: number }) => {
      if (!cartItem?.id) return;
      return await client.cart.updateQuantity({
        cartItemId: cartItem.id,
        quantity,
      });
    },
    onMutate: async ({ quantity }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["cart"] });

      // Snapshot the previous value
      const previousCart = queryClient.getQueryData(["cart"]);

      // Optimistically update to the new value
      queryClient.setQueryData(["cart"], (old: unknown) => {
        const oldCart = cachedCartSchema.safeParse(old).data;
        if (!oldCart) return old;

        return {
          ...oldCart,
          cart: {
            ...oldCart.cart,
            items: oldCart.cart.items.map((item) =>
              item.product.id === id ? { ...item, quantity } : item,
            ),
          },
        };
      });

      // Return context with previous value
      return { previousCart };
    },
    onError: (error: Error, _variables, context) => {
      // Rollback on error
      queryClient.setQueryData(["cart"], context?.previousCart);
      toast.error(getErrorMessage(error, "updating cart quantity"));
    },
    onSettled: () => {
      // Refetch to ensure we have the correct data
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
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
      toast.error(getErrorMessage(error, "updating wishlist"));
    },
  });

  const addToCart = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Check stock
    if (isOutOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    if (minimumOrderQuantity > stockQuantity) {
      toast.error(`Only ${stockQuantity} items available`);
      return;
    }

    // Check if user is authenticated
    if (!session?.user) {
      // Add to guest cart
      addToGuestCart({
        productId: id,
        name,
        price: effectivePrice,
        thumbnailUrl: imageUrl,
        quantity: minimumOrderQuantity,
        vendorName,
      });
      toast.success(`${name} added to cart!`);
      return;
    }

    addToCartMutation.mutate();
  };

  const updateQuantity = (newQuantity: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (newQuantity < 1) return;

    // Check if user is authenticated
    if (!session?.user) {
      // Update guest cart
      updateGuestCartQuantity(id, newQuantity);
      return;
    }

    // Update authenticated cart
    updateQuantityMutation.mutate({ quantity: newQuantity });
  };

  const currentQuantity = session?.user ? cartQuantity : guestCartQuantity;
  const isInCart = currentQuantity > 0;

  // Handle quantity input change
  const handleQuantityInputChange = (
    value: string,
    e?: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setQuantityInput(value);
  };

  // Clamp quantity to available stock
  const clampQuantity = (
    inputVal: string,
    e?: React.FocusEvent | React.KeyboardEvent,
  ) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const numValue = parseInt(inputVal) || 1;
    const clampedValue = Math.max(1, Math.min(stockQuantity, numValue));
    setQuantityInput(""); // Reset input state

    // Update cart with clamped value
    if (clampedValue !== currentQuantity) {
      updateQuantity(clampedValue);
    }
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

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      toast.error("Please sign in to proceed");
      void navigate({ to: "/login" });
      return;
    }

    addToCart(e);
    setTimeout(() => {
      window.location.href = "/checkout";
    }, 1000);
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
          <div
            className={`absolute ${discountPercentage ? "top-10" : "top-2"} left-2 z-10 bg-orange-500 text-white px-2 py-0.5 rounded-md text-[10px] font-semibold shadow-md`}
          >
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
            {reviewCount > 0
              ? `${rating.toFixed(1)} (${reviewCount.toLocaleString()})`
              : "No ratings yet"}
          </span>
        </div>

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
          {isInCart ? (
            /* Quantity Counter when item is in cart */
            <div className="flex-1 flex items-center justify-center gap-2 bg-primary/10 border-2 border-primary rounded-lg h-8 md:h-9 px-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => updateQuantity(currentQuantity - 1, e)}
                disabled={
                  currentQuantity <= 1 || updateQuantityMutation.isPending
                }
                className="h-6 w-6 rounded-md hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Minus className="w-3 h-3" />
              </Button>
              <input
                type="number"
                value={quantityInput || currentQuantity}
                onChange={(e) => handleQuantityInputChange(e.target.value, e)}
                onBlur={(e) =>
                  clampQuantity(quantityInput || currentQuantity.toString(), e)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    clampQuantity(
                      quantityInput || currentQuantity.toString(),
                      e,
                    );
                    e.currentTarget.blur();
                  }
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                disabled={updateQuantityMutation.isPending}
                className="text-sm md:text-base font-bold text-primary min-w-[24px] w-12 text-center bg-transparent border-0 focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => updateQuantity(currentQuantity + 1, e)}
                disabled={
                  updateQuantityMutation.isPending ||
                  currentQuantity >= stockQuantity
                }
                className="h-6 w-6 rounded-md hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          ) : (
            /* Add button when item is not in cart */
            <Button
              size="sm"
              onClick={(e) => addToCart(e)}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-xs md:text-sm h-8 md:h-9 rounded-lg shadow-sm hover:shadow-md transition-shadow"
              disabled={isOutOfStock || addToCartMutation.isPending}
            >
              <ShoppingCart className="w-3 h-3 md:w-4 md:h-4 mr-1" />
              {addToCartMutation.isPending ? "Adding..." : "Add"}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={handleBuyNow}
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
