import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { client } from "@/utils/orpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface WriteReviewModalProps {
  productId: string;
  productName: string;
  orderItemId: string;
  open: boolean;
  onClose: () => void;
}

/**
 * Write Review Modal
 * Allows users to create a new product review
 */
export function WriteReviewModal({
  productId,
  productName,
  orderItemId,
  open,
  onClose,
}: WriteReviewModalProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    rating: 0,
    reviewText: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hoveredRating, setHoveredRating] = useState(0);

  // Create review mutation
  const createMutation = useMutation({
    mutationFn: async (data: {
      productId: string;
      orderItemId: string;
      rating: number;
      reviewText: string;
    }) => {
      return await client.review.createReview(data);
    },
    onSuccess: () => {
      // Close modal immediately to prevent double submissions
      handleClose();

      // Show success message
      toast.success("Review submitted successfully");

      // Invalidate queries after modal is closed
      void queryClient.invalidateQueries({
        queryKey: ["product", "reviews", productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
      void queryClient.invalidateQueries({
        queryKey: ["buyer", "reviewable-products"],
      });
      void queryClient.invalidateQueries({ queryKey: ["order"] });
      // Reload product data to get updated rating
      window.location.reload();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to submit review",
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
    if (createMutation.isPending) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    createMutation.mutate({
      productId,
      orderItemId,
      rating: formData.rating,
      reviewText: formData.reviewText.trim(),
    });
  };

  const handleClose = () => {
    setFormData({ rating: 0, reviewText: "" });
    setErrors({});
    setHoveredRating(0);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle>Write a Review</DialogTitle>
          <DialogDescription>
            Share your experience with {productName}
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
                >
                  <Star
                    className={`size-8 ${
                      star <= (hoveredRating || formData.rating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-gray-300"
                    }`}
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
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
