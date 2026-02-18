import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ReviewSummaryProps {
  rating: string; // Decimal string from database (e.g., "4.50")
  reviewCount: number;
  size?: "sm" | "md" | "lg";
  showDetailed?: boolean;
}

/**
 * Star Rating Component
 * Displays stars based on rating value
 */
export function StarRating({
  rating,
  size = "md",
}: {
  rating: number;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClasses = {
    sm: "size-3",
    md: "size-4",
    lg: "size-5",
  };

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercentage = Math.min(Math.max(rating - (star - 1), 0), 1);
        return (
          <div key={star} className="relative">
            {/* Empty star (background) */}
            <Star
              className={`${sizeClasses[size]} text-gray-300`}
              fill="currentColor"
            />
            {/* Filled star (overlay) */}
            {fillPercentage > 0 && (
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercentage * 100}%` }}
              >
                <Star
                  className={`${sizeClasses[size]} text-amber-400`}
                  fill="currentColor"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Review Summary Widget
 * Displays aggregate rating information for a product
 */
export function ReviewSummary({
  rating,
  reviewCount,
  size = "md",
  showDetailed = false,
}: ReviewSummaryProps) {
  const numericRating = rating ? parseFloat(rating) : 0;

  // Simple inline display (used in product cards, headers)
  if (!showDetailed) {
    return (
      <div className="flex items-center gap-2">
        <StarRating rating={numericRating} size={size} />
        <span className="text-sm font-medium text-gray-700">
          {numericRating.toFixed(1)}
        </span>
        {reviewCount > 0 && (
          <span className="text-sm text-gray-500">({reviewCount})</span>
        )}
      </div>
    );
  }

  // Detailed card display (used in product detail page)
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Left: Large Rating Display */}
          <div className="flex flex-col items-center md:min-w-[120px]">
            <div className="text-5xl font-bold text-gray-900">
              {numericRating.toFixed(1)}
            </div>
            <StarRating rating={numericRating} size="lg" />
            <div className="text-sm text-gray-600 mt-2">
              {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </div>
          </div>

          {/* Right: Rating Distribution (placeholder for future enhancement) */}
          <div className="flex-1 w-full">
            {reviewCount === 0 ? (
              <div className="text-center md:text-left py-4">
                <p className="text-gray-600">No reviews yet</p>
                <p className="text-sm text-gray-500 mt-1">
                  Be the first to review this product
                </p>
              </div>
            ) : (
              <div className="text-sm text-gray-600">
                <p>Based on {reviewCount} customer reviews</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
