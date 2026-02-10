import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/utils/orpc";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";
import { differenceInDays } from "date-fns";

interface EditReviewModalProps {
  review: {
    id: string;
    productId: string;
    productName: string;
    rating: number;
    reviewText: string | null;
    createdAt: Date;
  } | null;
  open: boolean;
  onClose: () => void;
}

/**
 * Edit Review Modal
 * Allows users to edit their existing product review within 30 days
 */
export function EditReviewModal({
  review,
  open,
  onClose,
}: EditReviewModalProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    rating: 0,
    reviewText: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hoveredRating, setHoveredRating] = useState(0);

  // Check if review can still be edited (within 30 days)
  const canEdit = review
    ? differenceInDays(new Date(), new Date(review.createdAt)) < 30
    : false;

  // Initialize form data when review changes
  useEffect(() => {
    if (review) {
      setFormData({
        rating: review.rating,
        reviewText: review.reviewText || "",
      });
    }
  }, [review]);

  // Update review mutation
  const updateMutation = useMutation({
    mutationFn: async (data: {
      reviewId: string;
      rating: number;
      reviewText: string;
    }) => {
      return await client.review.updateReview(data);
    },
    onSuccess: () => {
      // Close modal immediately to prevent double submissions
      handleClose();

      // Show success message
      toast.success("Review updated successfully");

      // Invalidate queries after modal is closed
      void queryClient.invalidateQueries({
        queryKey: ["product", "reviews", review?.productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to update review",
      );
    },
  });

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.rating === 0) {
      newErrors.rating = "Please select a rating";
    }

    if (formData.reviewText.trim().length < 10) {
      newErrors.reviewText = "Review must be at least 10 characters long";
    }

    if (formData.reviewText.trim().length > 2000) {
      newErrors.reviewText = "Review must not exceed 2000 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent double submission
    if (updateMutation.isPending) {
      return;
    }

    if (!review || !canEdit) {
      toast.error("This review can no longer be edited");
      return;
    }

    if (!validateForm()) {
      return;
    }

    updateMutation.mutate({
      reviewId: review.id,
      rating: formData.rating,
      reviewText: formData.reviewText.trim(),
    });
  };

  const handleClose = () => {
    setErrors({});
    setHoveredRating(0);
    onClose();
  };

  if (!review) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle>Edit Your Review</DialogTitle>
          <DialogDescription>
            Update your review for {review.productName}
            {!canEdit && (
              <span className="block text-red-600 mt-2">
                Note: Reviews can only be edited within 30 days of creation
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating Selection */}
          <div className="space-y-2">
            <Label htmlFor="rating">
              Rating <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                  disabled={!canEdit}
                >
                  <Star
                    className={`size-8 ${
                      star <= (hoveredRating || formData.rating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-gray-300"
                    } ${!canEdit ? "opacity-50 cursor-not-allowed" : ""}`}
                  />
                </button>
              ))}
              {formData.rating > 0 && (
                <span className="text-sm text-gray-600 ml-2">
                  {formData.rating} out of 5 stars
                </span>
              )}
            </div>
            {errors.rating && (
              <p className="text-sm text-red-600">{errors.rating}</p>
            )}
          </div>

          {/* Review Text */}
          <div className="space-y-2">
            <Label htmlFor="reviewText">
              Your Review <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="reviewText"
              placeholder="Share your thoughts about this product... (minimum 10 characters)"
              value={formData.reviewText}
              onChange={(e) =>
                setFormData({ ...formData, reviewText: e.target.value })
              }
              rows={6}
              className={errors.reviewText ? "border-red-500" : ""}
              disabled={!canEdit}
            />
            <div className="flex items-center justify-between">
              <div>
                {errors.reviewText && (
                  <p className="text-sm text-red-600">{errors.reviewText}</p>
                )}
              </div>
              <p className="text-sm text-gray-500">
                {formData.reviewText.length} / 2000
              </p>
            </div>
          </div>

          {/* Footer Buttons */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending || !canEdit}
            >
              {updateMutation.isPending ? "Updating..." : "Update Review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
