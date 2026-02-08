import { z } from "zod";
import { publicProcedure, protectedProcedure } from "../index";
import {
  canUserReviewProduct,
  createProductReview,
  updateProductReview,
  deleteProductReview,
  getProductReviews,
  getUserReviews,
  getReview,
  getReviewableProducts,
} from "@GhorBazar/db";
import { ORPCError } from "@orpc/server";

// Validation schemas
const createReviewSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  orderItemId: z.string().min(1, "Order item ID is required"),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  reviewText: z.string().max(2000, "Review text too long").optional(),
});

const updateReviewSchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5")
    .optional(),
  reviewText: z.string().max(2000, "Review text too long").optional(),
});

const deleteReviewSchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
});

const getProductReviewsSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  limit: z.number().int().min(1).max(50).optional().default(10),
  offset: z.number().int().min(0).optional().default(0),
  sortBy: z.enum(["recent", "highest", "lowest"]).optional().default("recent"),
});

const getUserReviewsSchema = z.object({
  limit: z.number().int().min(1).max(50).optional().default(10),
  offset: z.number().int().min(0).optional().default(0),
});

const canReviewProductSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  orderItemId: z.string().min(1, "Order item ID is required"),
});

const getReviewSchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
});

export const reviewRouter = {
  /**
   * Create a new product review (Protected)
   * User must have a delivered order with the product
   */
  createReview: protectedProcedure
    .input(createReviewSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        // Validate user can review this product
        const validation = await canUserReviewProduct({
          userId,
          productId: input.productId,
          orderItemId: input.orderItemId,
        });

        if (!validation.canReview) {
          throw new ORPCError("FORBIDDEN", {
            message: validation.reason || "Cannot create review",
          });
        }

        // Create the review
        const reviewId = await createProductReview({
          userId,
          productId: input.productId,
          orderId: validation.orderId!,
          orderItemId: input.orderItemId,
          rating: input.rating,
          reviewText: input.reviewText,
        });

        return {
          success: true,
          reviewId,
          message: "Review created successfully",
        };
      } catch (error) {
        console.error("Create review error:", error);

        if (error instanceof ORPCError) {
          throw error;
        }

        if (error instanceof Error) {
          throw new ORPCError("BAD_REQUEST", {
            message: error.message,
          });
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to create review",
        });
      }
    }),

  /**
   * Update an existing review (Protected)
   * User can only update their own review within 30 days
   */
  updateReview: protectedProcedure
    .input(updateReviewSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        // Update the review (ownership and 30-day check handled in DB function)
        await updateProductReview({
          reviewId: input.reviewId,
          userId,
          rating: input.rating,
          reviewText: input.reviewText,
        });

        return {
          success: true,
          message: "Review updated successfully",
        };
      } catch (error) {
        console.error("Update review error:", error);

        if (error instanceof Error) {
          if (error.message.includes("30 days")) {
            throw new ORPCError("FORBIDDEN", {
              message: "Cannot edit review after 30 days",
            });
          }

          if (error.message.includes("not found")) {
            throw new ORPCError("NOT_FOUND", {
              message: "Review not found",
            });
          }

          throw new ORPCError("BAD_REQUEST", {
            message: error.message,
          });
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to update review",
        });
      }
    }),

  /**
   * Delete a review (Protected)
   * User can only delete their own review
   */
  deleteReview: protectedProcedure
    .input(deleteReviewSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        await deleteProductReview(input.reviewId, userId);

        return {
          success: true,
          message: "Review deleted successfully",
        };
      } catch (error) {
        console.error("Delete review error:", error);

        if (error instanceof Error) {
          if (error.message.includes("not found")) {
            throw new ORPCError("NOT_FOUND", {
              message: "Review not found",
            });
          }

          throw new ORPCError("BAD_REQUEST", {
            message: error.message,
          });
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to delete review",
        });
      }
    }),

  /**
   * Get reviews for a product (Public)
   * Anyone can view product reviews
   */
  getProductReviews: publicProcedure
    .input(getProductReviewsSchema)
    .handler(async ({ input }) => {
      try {
        const result = await getProductReviews({
          productId: input.productId,
          limit: input.limit,
          offset: input.offset,
          sortBy: input.sortBy,
        });

        return result;
      } catch (error) {
        console.error("Get product reviews error:", error);

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to fetch reviews",
        });
      }
    }),

  /**
   * Get current user's reviews (Protected)
   */
  getUserReviews: protectedProcedure
    .input(getUserReviewsSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        const result = await getUserReviews({
          userId,
          limit: input.limit,
          offset: input.offset,
        });

        return result;
      } catch (error) {
        console.error("Get user reviews error:", error);

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to fetch user reviews",
        });
      }
    }),

  /**
   * Get products that user can review (Protected)
   * Returns products from delivered orders without reviews
   */
  getReviewableProducts: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session.user.id;

    try {
      const products = await getReviewableProducts(userId);

      return {
        products,
        count: products.length,
      };
    } catch (error) {
      console.error("Get reviewable products error:", error);

      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Failed to fetch reviewable products",
      });
    }
  }),

  /**
   * Check if user can review a product (Protected)
   * Used to show/hide review button
   */
  canReviewProduct: protectedProcedure
    .input(canReviewProductSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        const result = await canUserReviewProduct({
          userId,
          productId: input.productId,
          orderItemId: input.orderItemId,
        });

        return result;
      } catch (error) {
        console.error("Can review product error:", error);

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to check review eligibility",
        });
      }
    }),

  /**
   * Get a specific review by ID (Public)
   */
  getReview: publicProcedure
    .input(getReviewSchema)
    .handler(async ({ input }) => {
      try {
        const review = await getReview(input.reviewId);

        if (!review) {
          throw new ORPCError("NOT_FOUND", {
            message: "Review not found",
          });
        }

        return review;
      } catch (error) {
        console.error("Get review error:", error);

        if (error instanceof ORPCError) {
          throw error;
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to fetch review",
        });
      }
    }),
};
