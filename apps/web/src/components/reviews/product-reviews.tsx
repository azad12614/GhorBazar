import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { client } from "@/utils/orpc";
import { StarRating } from "@/components/reviews/review-summary";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ProductReviewsProps {
  productId: string;
}

interface Review {
  id: string;
  rating: number;
  reviewText: string | null;
  isVerifiedPurchase: boolean;
  createdAt: Date;
  updatedAt: Date;
  user:
    | {
        id: string;
      }
    | {
        id: string;
      }[];
}

/**
 * Product Reviews Component
 * Displays paginated list of product reviews
 */
export function ProductReviews({ productId }: ProductReviewsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch product reviews
  const { data, isLoading, error } = useQuery({
    queryKey: ["product", "reviews", productId, currentPage],
    queryFn: async () => {
      return await client.review.getProductReviews({
        productId,
        limit: pageSize,
        offset: (currentPage - 1) * pageSize,
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Failed to load reviews</p>
        <p className="text-sm text-gray-500 mt-1">
          {error instanceof Error ? error.message : "Unknown error"}
        </p>
      </div>
    );
  }

  if (!data || data.reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg">No reviews yet</p>
        <p className="text-sm text-gray-500 mt-2">
          Be the first to share your experience with this product
        </p>
      </div>
    );
  }

  const { reviews, total } = data;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div>
      {/* Reviews List */}
      <div className="space-y-4 mb-6">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-6">
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, total)} of {total} reviews
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="size-4 mr-1" />
              Previous
            </Button>
            <div className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="size-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Individual Review Card
 */
function ReviewCard({ review }: { review: Review }) {
  const timeAgo = formatDistanceToNow(new Date(review.createdAt), {
    addSuffix: true,
  });

  // Handle user as array or object
  const user = Array.isArray(review.user) ? review.user[0]! : review.user;

  // Get user name from ID (simplified display)
  const userName = `User ${user.id.slice(0, 8)}`;

  return (
    <Card>
      <CardContent className="p-6">
        {/* Header: User info and rating */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-3">
            {/* User Avatar */}
            <div className="size-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-medium overflow-hidden shrink-0">
              <span>{userName.charAt(0).toUpperCase()}</span>
            </div>

            {/* User name and time */}
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-gray-900">{userName}</h4>
                {review.isVerifiedPurchase && (
                  <Badge
                    variant="outline"
                    className="text-green-700 border-green-700"
                  >
                    <CheckCircle className="size-3 mr-1" />
                    Verified Purchase
                  </Badge>
                )}
              </div>
              <div className="text-sm text-gray-500 mt-0.5">{timeAgo}</div>
            </div>
          </div>

          {/* Rating */}
          <div className="shrink-0">
            <StarRating rating={review.rating} size="sm" />
          </div>
        </div>

        {/* Review Text */}
        {review.reviewText && (
          <>
            <Separator className="mb-4" />
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {review.reviewText}
            </p>
          </>
        )}

        {/* Updated indicator */}
        {review.updatedAt &&
          new Date(review.updatedAt).getTime() !==
            new Date(review.createdAt).getTime() && (
            <div className="text-xs text-gray-500 mt-4">
              (Edited{" "}
              {formatDistanceToNow(new Date(review.updatedAt), {
                addSuffix: true,
              })}
              )
            </div>
          )}
      </CardContent>
    </Card>
  );
}
