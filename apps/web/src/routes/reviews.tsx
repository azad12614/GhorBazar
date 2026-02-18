import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requireBuyer } from "@/lib/auth-guards";
import { client } from "@/utils/orpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/reviews/review-summary";
import { EditReviewModal } from "@/components/reviews/edit-review-modal";
import { WriteReviewModal } from "@/components/reviews/write-review-modal";
import {
  Star,
  Edit2,
  Trash2,
  ShoppingBag,
  CheckCircle,
  Package,
} from "lucide-react";
import { formatDistanceToNow, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/reviews")({
  component: RouteComponent,
  beforeLoad: async (opts) => {
    const session = await requireBuyer({ context: opts.context });
    return { session };
  },
});

interface UserReview {
  id: string;
  productId: string;
  rating: number;
  reviewText: string | null;
  isVerifiedPurchase: boolean;
  createdAt: Date;
  updatedAt: Date;
  product: {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string | null;
    price: string;
  };
}

interface ReviewableProduct {
  productId: string;
  productName: string;
  productSlug: string;
  thumbnailUrl: string | null;
  orderItemId: string;
  orderId: string;
  deliveredAt: Date;
}

function RouteComponent() {
  const [writeModalOpen, setWriteModalOpen] = useState(false);
  const [selectedReviewable, setSelectedReviewable] =
    useState<ReviewableProduct | null>(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<{
    id: string;
    productId: string;
    productName: string;
    rating: number;
    reviewText: string | null;
    createdAt: Date;
  } | null>(null);

  const queryClient = useQueryClient();

  // Fetch user's reviews
  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    error: reviewsError,
  } = useQuery({
    queryKey: ["buyer", "reviews"],
    queryFn: async () => {
      return await client.review.getUserReviews({});
    },
  });

  // Fetch products user can review
  const {
    data: reviewableData,
    isLoading: reviewableLoading,
    error: reviewableError,
  } = useQuery({
    queryKey: ["buyer", "reviewable-products"],
    queryFn: async () => {
      return await client.review.getReviewableProducts();
    },
  });

  // Delete review mutation
  const deleteMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      return await client.review.deleteReview({ reviewId });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
      void queryClient.invalidateQueries({
        queryKey: ["buyer", "reviewable-products"],
      });
      toast.success("Review deleted successfully");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete review",
      );
    },
  });

  const handleWriteReview = (item: ReviewableProduct) => {
    setSelectedReviewable(item);
    setWriteModalOpen(true);
  };

  const handleEdit = (review: UserReview) => {
    setSelectedReview({
      id: review.id,
      productId: review.productId,
      productName: review.product.name,
      rating: review.rating,
      reviewText: review.reviewText,
      createdAt: review.createdAt,
    });
    setEditModalOpen(true);
  };

  const handleDelete = (reviewId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this review? This action cannot be undone.",
      )
    ) {
      deleteMutation.mutate(reviewId);
    }
  };

  if (reviewsLoading || reviewableLoading) {
    return (
      <div className="container mx-auto p-6 max-w-5xl">
        <Skeleton className="h-10 w-48 mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (reviewsError || reviewableError) {
    return (
      <div className="container mx-auto p-6 max-w-5xl">
        <div className="text-center py-12">
          <p className="text-red-600 text-lg">Failed to load reviews</p>
          <p className="text-sm text-gray-500 mt-2">
            {reviewsError instanceof Error
              ? reviewsError.message
              : reviewableError instanceof Error
                ? reviewableError.message
                : "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  const reviews = (reviewsData?.reviews || []) as unknown as UserReview[];
  const reviewableProducts = (reviewableData?.products ||
    []) as unknown as ReviewableProduct[];

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Reviews</h1>
        <p className="text-gray-600">
          Manage your product reviews and share your experience
        </p>
      </div>

      {/* Products to Review Section */}
      {reviewableProducts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Package className="size-5 text-primary" />
            Products You Can Review ({reviewableProducts.length})
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {reviewableProducts.map((item) => (
              <Card key={item.orderItemId}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {/* Product Image */}
                    <div className="size-20 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.productName}
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="size-full flex items-center justify-center">
                          <ShoppingBag className="size-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to="/products/$productSlug"
                        params={{ productSlug: item.productSlug }}
                        className="font-medium text-gray-900 hover:text-primary line-clamp-1"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        Delivered{" "}
                        {formatDistanceToNow(new Date(item.deliveredAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>

                    {/* Action Button */}
                    <Button size="sm" onClick={() => handleWriteReview(item)}>
                      <Star className="size-4 mr-2" />
                      Write Review
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* My Reviews Section */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Star className="size-5 text-amber-500 fill-amber-500" />
          My Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Star className="size-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No reviews yet
              </h3>
              <p className="text-gray-600 mb-6">
                Share your experience with products you&apos;ve purchased
              </p>
              <Link to="/orders">
                <Button>
                  <Package className="size-4 mr-2" />
                  View My Orders
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => {
              const canEdit =
                differenceInDays(new Date(), new Date(review.createdAt)) < 30;
              const timeAgo = formatDistanceToNow(new Date(review.createdAt), {
                addSuffix: true,
              });

              return (
                <Card key={review.id}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <Link
                        to="/products/$productSlug"
                        params={{ productSlug: review.product.slug }}
                        className="shrink-0"
                      >
                        <div className="size-24 bg-gray-100 rounded-lg overflow-hidden">
                          {review.product.thumbnailUrl ? (
                            <img
                              src={review.product.thumbnailUrl}
                              alt={review.product.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="size-full flex items-center justify-center">
                              <ShoppingBag className="size-8 text-gray-400" />
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Review Content */}
                      <div className="flex-1 min-w-0">
                        {/* Product Name and Actions */}
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <Link
                              to="/products/$productSlug"
                              params={{ productSlug: review.product.slug }}
                              className="font-semibold text-gray-900 hover:text-primary line-clamp-2"
                            >
                              {review.product.name}
                            </Link>
                            <div className="flex items-center gap-2 mt-1">
                              <StarRating rating={review.rating} size="sm" />
                              {review.isVerifiedPurchase && (
                                <Badge
                                  variant="outline"
                                  className="text-green-700 border-green-700"
                                >
                                  <CheckCircle className="size-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(review)}
                              disabled={!canEdit}
                              title={
                                canEdit
                                  ? "Edit review"
                                  : "Reviews can only be edited within 30 days"
                              }
                            >
                              <Edit2 className="size-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(review.id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="size-4 text-red-600" />
                            </Button>
                          </div>
                        </div>

                        {/* Review Text */}
                        {review.reviewText && (
                          <>
                            <Separator className="mb-3" />
                            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                              {review.reviewText}
                            </p>
                          </>
                        )}

                        {/* Meta Info */}
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                          <span>Reviewed {timeAgo}</span>
                          {review.updatedAt &&
                            new Date(review.updatedAt).getTime() !==
                              new Date(review.createdAt).getTime() && (
                              <span>
                                (Edited{" "}
                                {formatDistanceToNow(
                                  new Date(review.updatedAt),
                                  {
                                    addSuffix: true,
                                  },
                                )}
                                )
                              </span>
                            )}
                          {!canEdit && (
                            <span className="text-amber-600">
                              No longer editable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Write Review Modal */}
      {selectedReviewable && (
        <WriteReviewModal
          productId={selectedReviewable.productId}
          productName={selectedReviewable.productName}
          orderItemId={selectedReviewable.orderItemId}
          open={writeModalOpen}
          onClose={() => {
            setWriteModalOpen(false);
            setSelectedReviewable(null);
          }}
        />
      )}

      {/* Edit Review Modal */}
      <EditReviewModal
        review={selectedReview}
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedReview(null);
        }}
      />
    </div>
  );
}
