import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ProductCard } from "@/components/product/product-card";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { StockBadge } from "@/components/product/stock-badge";
import { ProductReviews } from "@/components/reviews/product-reviews";
import { ReviewSummary } from "@/components/reviews/review-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/utils/error";
import { addToGuestCart } from "@/utils/guest-cart";
import { client } from "@/utils/orpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  ShoppingCart,
  Star,
  Store,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
  displayOrder: number;
}

interface ProductDetailPageProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    specifications: string | null;
    brand: string | null;
    price: string;
    salePrice: string | null;
    stockQuantity: number;
    unitType: string;
    minimumOrderQuantity: number;
    rating: string;
    reviewCount: number;
    thumbnailUrl: string | null;
    images?: ProductImage[];
    categoryId: string;
    categoryName: string;
    categorySlug: string;
    subcategoryId: string | null;
    subcategoryName: string | null;
    subcategorySlug: string | null;
    vendorId: string;
    vendorName: string;
    businessName: string;
    verificationStatus: string;
  };
  relatedProducts?: {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string | null;
    price: string;
    salePrice: string | null;
    stockQuantity: number;
    brand: string | null;
  }[];
}

export function ProductDetailPage({
  product,
  relatedProducts = [],
}: ProductDetailPageProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [quantity, setQuantity] = useState(product.minimumOrderQuantity || 1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Check if product is in wishlist
  const { data: wishlistStatus } = useQuery({
    queryKey: ["wishlist", "status", product.id],
    queryFn: async () =>
      await client.wishlist.isInWishlist({ productId: product.id }),
    enabled: !!session?.user,
  });

  // Update local state when wishlist status changes
  useEffect(() => {
    if (wishlistStatus) {
      setIsWishlisted(wishlistStatus.inWishlist);
    }
  }, [wishlistStatus]);

  // Build images array from product images or fallback to thumbnail
  const allImages: { url: string; alt: string }[] = [];

  if (product.images && product.images.length > 0) {
    product.images.forEach((img) => {
      allImages.push({ url: img.url, alt: img.altText || product.name });
    });
  }

  // Add thumbnail if not already in images
  if (
    product.thumbnailUrl &&
    !allImages.some((img) => img.url === product.thumbnailUrl)
  ) {
    allImages.unshift({ url: product.thumbnailUrl, alt: product.name });
  }

  // If no images at all, we'll show a placeholder
  const hasImages = allImages.length > 0;
  const currentImage = hasImages ? allImages[selectedImageIndex] : null;

  const effectivePrice = product.salePrice || product.price;
  const hasDiscount =
    !!product.salePrice && product.salePrice !== product.price;
  const discountPercentage = hasDiscount
    ? Math.round(
        ((parseFloat(product.price) - parseFloat(effectivePrice)) /
          parseFloat(product.price)) *
          100,
      )
    : 0;

  const isOutOfStock = product.stockQuantity === 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 10;

  // Navigate to previous image
  const prevImage = () => {
    setSelectedImageIndex((prev) =>
      prev === 0 ? allImages.length - 1 : prev - 1,
    );
  };

  // Navigate to next image
  const nextImage = () => {
    setSelectedImageIndex((prev) =>
      prev === allImages.length - 1 ? 0 : prev + 1,
    );
  };

  // Format price for display
  const formatPrice = (price: string) => {
    return parseInt(price).toLocaleString("en-BD");
  };

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async (qty: number) => {
      return await client.cart.addItem({
        productId: product.id,
        quantity: qty,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success(`${product.name} added to cart!`);
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "adding item to cart"));
    },
  });

  // Handle add to cart
  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    if (quantity > product.stockQuantity) {
      toast.error(`Only ${product.stockQuantity} items available`);
      return;
    }

    // Check if user is authenticated
    if (!session?.user) {
      // Add to guest cart
      addToGuestCart({
        productId: product.id,
        name: product.name,
        price: effectivePrice,
        thumbnailUrl: product.thumbnailUrl,
        quantity,
        vendorName: product.businessName,
      });
      toast.success(`${product.name} added to cart!`);
      return;
    }

    addToCartMutation.mutate(quantity);
  };

  // Handle buy now
  const handleBuyNow = () => {
    if (!session?.user) {
      toast.error("Please sign in to proceed");
      void navigate({ to: "/login" });
      return;
    }

    handleAddToCart();
    // Navigate to checkout after adding to cart
    setTimeout(() => {
      window.location.href = "/checkout";
    }, 1000);
  };

  // Toggle wishlist mutation
  const toggleWishlistMutation = useMutation({
    mutationFn: async () => {
      return await client.wishlist.toggleWishlist({ productId: product.id });
    },
    onSuccess: (result) => {
      setIsWishlisted(result.inWishlist);
      toast.success(
        result.inWishlist ? "Added to wishlist" : "Removed from wishlist",
      );
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      void queryClient.invalidateQueries({ queryKey: ["wishlist", "count"] });
      void queryClient.invalidateQueries({
        queryKey: ["wishlist", "status", product.id],
      });
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "updating wishlist"));
    },
  });

  // Handle wishlist toggle
  const toggleWishlist = () => {
    if (!session?.user) {
      toast.error("Please login to add to wishlist");
      void navigate({ to: "/login" });
      return;
    }

    toggleWishlistMutation.mutate();
  };

  // Handle share
  const handleShare = () => {
    if (navigator.share) {
      void navigator
        .share({
          title: product.name,
          text: `Check out ${product.name} on GhorBazar`,
          url: window.location.href,
        })
        .catch((err: unknown) => {
          console.error("Error sharing:", err);
        });
    } else {
      void navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-4 md:py-8 max-w-7xl">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            {
              label: product.categoryName,
              href: `/category/${product.categorySlug}`,
            },
            ...(product.subcategoryName
              ? [
                  {
                    label: product.subcategoryName,
                    href: `/category/${product.categorySlug}/${product.subcategorySlug}`,
                  },
                ]
              : []),
            { label: product.name },
          ]}
        />

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 mb-12 lg:items-start">
          {/* Product Images Gallery */}
          <div className="relative space-y-6 lg:sticky lg:top-4">
            {/* Main Image */}
            <div className="aspect-square rounded-2xl overflow-hidden bg-linear-to-br from-muted/50 to-muted shadow-2xl group relative">
              {currentImage ? (
                <img
                  src={currentImage.url}
                  alt={currentImage.alt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-linear-to-br from-muted to-muted/50">
                  <div className="text-center">
                    <div className="text-6xl mb-2">📦</div>
                    <p>No Image Available</p>
                  </div>
                </div>
              )}

              {/* Image Navigation Arrows */}
              {allImages.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/95 backdrop-blur-md hover:bg-background shadow-lg rounded-full h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/95 backdrop-blur-md hover:bg-background shadow-lg rounded-full h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </>
              )}

              {/* Discount Badge */}
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-linear-to-r from-red-500 to-orange-500 text-white px-4 py-2 rounded-full font-bold text-sm md:text-base shadow-lg animate-pulse">
                  🔥 {discountPercentage}% OFF
                </div>
              )}

              {/* Out of Stock Overlay */}
              {isOutOfStock && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="bg-red-500 text-white px-6 py-3 rounded-full font-bold text-lg">
                    Out of Stock
                  </span>
                </div>
              )}

              {/* Wishlist & Share Icons */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={toggleWishlist}
                  className="bg-background/95 backdrop-blur-md hover:bg-background shadow-lg rounded-full h-11 w-11"
                >
                  <Heart
                    className={`h-5 w-5 transition-all ${isWishlisted ? "fill-red-500 text-red-500 scale-110" : ""}`}
                  />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={handleShare}
                  className="bg-background/95 backdrop-blur-md hover:bg-background shadow-lg rounded-full h-11 w-11"
                >
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>

              {/* Image Counter */}
              {allImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-sm font-medium">
                  {selectedImageIndex + 1} / {allImages.length}
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {allImages.length > 1 && (
              <div className="flex gap-2 md:gap-3 pb-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
                {allImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImageIndex === index
                        ? "border-primary ring-2 ring-primary/20 scale-105"
                        : "border-transparent hover:border-muted-foreground/30"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col gap-4">
            {/* Product Title & Brand */}
            <div className="space-y-2">
              {product.brand && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Brand
                  </span>
                  <Badge
                    variant="secondary"
                    className="text-sm font-bold px-3 py-1"
                  >
                    {product.brand}
                  </Badge>
                </div>
              )}
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-foreground leading-tight">
                {product.name}
              </h1>
            </div>

            {/* All Product Details in One Card */}
            <Card className="shadow-lg">
              <CardContent className="p-5 md:p-6 space-y-5">
                {/* Price Section */}
                <div>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl md:text-4xl font-black text-foreground">
                        ৳{formatPrice(effectivePrice)}
                      </span>
                      {hasDiscount && (
                        <span className="text-lg md:text-xl text-muted-foreground line-through opacity-60">
                          ৳{formatPrice(product.price)}
                        </span>
                      )}
                    </div>
                    {hasDiscount && (
                      <Badge className="bg-linear-to-r from-green-500 to-emerald-500 text-white border-0 px-2.5 py-1 text-xs font-bold">
                        Save ৳
                        {formatPrice(
                          (
                            parseFloat(product.price) -
                            parseFloat(effectivePrice)
                          ).toString(),
                        )}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    per {product.unitType}
                  </p>

                  {/* Stock Status */}
                  <div className="mt-3">
                    <StockBadge
                      stockQuantity={product.stockQuantity}
                      className="w-fit text-sm"
                    />
                  </div>
                </div>

                <Separator />

                {/* Customer Reviews */}
                <div>
                  <ReviewSummary
                    rating={product.rating}
                    reviewCount={product.reviewCount}
                    size="md"
                  />
                </div>

                <Separator />

                {/* Quantity Selector */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <span className="text-base">📦</span> Select Quantity
                  </label>
                  <QuantitySelector
                    value={quantity}
                    onChange={setQuantity}
                    min={product.minimumOrderQuantity}
                    max={product.stockQuantity}
                    disabled={isOutOfStock}
                  />
                  <div className="space-y-1">
                    {product.minimumOrderQuantity > 1 && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <span>ℹ️</span> Minimum order:{" "}
                        {product.minimumOrderQuantity} {product.unitType}(s)
                      </p>
                    )}
                    {!isOutOfStock && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <span>📊</span> {product.stockQuantity}{" "}
                        {product.unitType}(s) available
                      </p>
                    )}
                    {isLowStock && (
                      <p className="text-xs text-orange-500 flex items-center gap-1 font-medium">
                        <span>⚠️</span> Only {product.stockQuantity} left -
                        order soon!
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || addToCartMutation.isPending}
                    className="flex-1 h-11 text-base font-bold bg-linear-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all"
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                    className="flex-1 h-11 text-base font-bold bg-linear-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white border-0 transition-all"
                  >
                    Buy Now
                  </Button>
                </div>

                <Separator />

                {/* Vendor Info */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-primary/10 rounded-lg">
                      <Store className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm md:text-base flex items-center gap-2 flex-wrap">
                        {product.businessName}
                        {product.verificationStatus === "approved" && (
                          <Badge className="bg-linear-to-r from-blue-500 to-cyan-500 text-white border-0 flex items-center gap-1 px-2 py-0.5 text-xs">
                            <CheckCircle className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        👤 {product.vendorName}
                      </p>
                    </div>
                  </div>
                  <a href={`#/vendor-shop/${product.vendorId}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="font-semibold hover:bg-primary hover:text-primary-foreground transition-all shrink-0"
                    >
                      Visit Shop
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Product Description & Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-12">
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            {product.description && (
              <Card className="shadow-md">
                <CardContent className="p-5 md:p-7">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <span className="text-2xl">📝</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black">
                      Description
                    </h2>
                  </div>
                  <div className="text-sm md:text-base text-foreground/80 whitespace-pre-wrap leading-relaxed">
                    {product.description}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Specifications */}
            {product.specifications && (
              <Card className="shadow-md">
                <CardContent className="p-5 md:p-7">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <span className="text-2xl">⚙️</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black">
                      Specifications
                    </h2>
                  </div>
                  <div className="text-sm md:text-base text-foreground/80 whitespace-pre-wrap leading-relaxed bg-muted/30 p-4 rounded-xl border">
                    {product.specifications}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Additional Info Sidebar */}
          <div className="space-y-5">
            <Card className="shadow-md bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
              <CardContent className="p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🚚</span>
                  <h3 className="font-bold text-base md:text-lg">
                    Delivery Information
                  </h3>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg border">
                    <span className="text-muted-foreground">Delivery Time</span>
                    <span className="font-bold text-green-600">2-5 days</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg border">
                    <span className="text-muted-foreground">
                      Cash on Delivery
                    </span>
                    <Badge className="bg-linear-to-r from-green-500 to-emerald-500 text-white border-0">
                      ✓ Available
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-md bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
              <CardContent className="p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🔄</span>
                  <h3 className="font-bold text-base md:text-lg">
                    Return Policy
                  </h3>
                </div>
                <p className="text-sm text-foreground/70 p-3 bg-background/50 rounded-lg border leading-relaxed">
                  <strong className="text-blue-600 dark:text-blue-400">
                    7 days
                  </strong>{" "}
                  easy return policy. Product must be in original condition with
                  all packaging.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Product Reviews Section */}
        <div className="mb-12">
          <Card className="shadow-md">
            <CardContent className="p-5 md:p-7">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Star className="size-6 text-amber-500 fill-amber-500" />
                </div>
                <h2 className="text-2xl md:text-3xl font-black">
                  Customer Reviews
                </h2>
              </div>

              {/* Review Summary (detailed version) */}
              <div className="mb-8">
                <ReviewSummary
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  showDetailed={true}
                />
              </div>

              {/* Reviews List */}
              <ProductReviews productId={product.id} />
            </CardContent>
          </Card>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-7">
              <div className="p-2 bg-primary/10 rounded-lg">
                <span className="text-2xl">✨</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black">
                You May Also Like
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  id={relatedProduct.id}
                  name={relatedProduct.name}
                  slug={relatedProduct.slug}
                  imageUrl={relatedProduct.thumbnailUrl}
                  price={relatedProduct.price}
                  salePrice={relatedProduct.salePrice}
                  stockQuantity={relatedProduct.stockQuantity}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
