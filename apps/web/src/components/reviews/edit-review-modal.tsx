import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { client } from "@/utils/orpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { differenceInDays } from "date-fns";
import { AlertCircle, Loader2, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const RATING_LABELS = ["", "Terrible", "Poor", "Average", "Good", "Excellent"];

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

export function EditReviewModal({
  review,
  open,
  onClose,
}: EditReviewModalProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({ rating: 0, reviewText: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hoveredRating, setHoveredRating] = useState(0);

  const canEdit = review
    ? differenceInDays(new Date(), new Date(review.createdAt)) < 30
    : false;

  useEffect(() => {
    if (review) {
      setFormData({
        rating: review.rating,
        reviewText: review.reviewText || "",
      });
    }
  }, [review]);

  const updateMutation = useMutation({
    mutationFn: async (data: {
      reviewId: string;
      rating: number;
      reviewText: string;
    }) => {
      return await client.review.updateReview(data);
    },
    onSuccess: () => {
      handleClose();
      toast.success("Review updated successfully");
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
    if (formData.rating === 0) newErrors.rating = "Please select a rating";
    if (formData.reviewText.trim().length < 10)
      newErrors.reviewText = "Review must be at least 10 characters";
    if (formData.reviewText.trim().length > 2000)
      newErrors.reviewText = "Review must not exceed 2000 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (updateMutation.isPending) return;
    if (!review || !canEdit) {
      toast.error("This review can no longer be edited");
      return;
    }
    if (!validateForm()) return;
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

  const activeRating = hoveredRating || formData.rating;
  const charCount = formData.reviewText.length;
  const charCountColor =
    charCount > 1900
      ? "text-destructive"
      : charCount > 1500
        ? "text-warning"
        : "text-muted-foreground";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg gap-0 p-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="text-xl font-semibold text-foreground">
            Edit Your Review
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
            {review.productName}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-5">
            {/* Cannot edit warning */}
            {!canEdit && (
              <div className="flex items-start gap-2.5 px-3 py-2.5 bg-destructive/10 border border-destructive/20 rounded-[--radius] text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <span>
                  Reviews can only be edited within 30 days of submission.
                </span>
              </div>
            )}

            {/* Star Rating */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">
                Your Rating <span className="text-destructive">*</span>
              </Label>
              <div className="flex flex-col items-center gap-2 py-4 px-4 bg-muted rounded-[--radius]">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      onMouseEnter={() => canEdit && setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      disabled={!canEdit}
                      className="p-1 rounded-md transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <Star
                        className={`size-9 transition-colors ${
                          star <= activeRating
                            ? "text-amber-400 fill-amber-400"
                            : "text-border fill-border"
                        } ${!canEdit ? "opacity-60" : ""}`}
                      />
                    </button>
                  ))}
                </div>
                <span
                  className={`text-sm font-medium h-5 transition-colors ${
                    activeRating > 0
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {activeRating > 0
                    ? RATING_LABELS[activeRating]
                    : "Select a rating"}
                </span>
              </div>
              {errors.rating && (
                <p className="text-sm text-destructive">{errors.rating}</p>
              )}
            </div>

            {/* Review Text */}
            <div className="space-y-2">
              <Label
                htmlFor="reviewText"
                className="text-sm font-medium text-foreground"
              >
                Your Review <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="reviewText"
                placeholder="Share your thoughts — what did you like or dislike? Would you recommend it?"
                value={formData.reviewText}
                onChange={(e) =>
                  setFormData({ ...formData, reviewText: e.target.value })
                }
                rows={5}
                disabled={!canEdit}
                className={`resize-none ${
                  errors.reviewText
                    ? "border-destructive focus-visible:ring-destructive"
                    : ""
                }`}
              />
              <div className="flex items-start justify-between gap-4">
                {errors.reviewText ? (
                  <p className="text-sm text-destructive">
                    {errors.reviewText}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Minimum 10 characters
                  </p>
                )}
                <span
                  className={`text-xs shrink-0 tabular-nums ${charCountColor}`}
                >
                  {charCount} / 2000
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="px-6 py-4 border-t border-border bg-muted/40 gap-2">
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
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Review"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
