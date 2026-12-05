import { db } from "../index";
import { productReview } from "../schema/review";
import { product } from "../schema/products";
import { order, orderItem } from "../schema/order";
import { eq, and, desc, sql, count } from "drizzle-orm";

/**
 * Check if a user can review a product
 * Requirements:
 * 1. User must have ordered the product
 * 2. Order must be delivered
 * 3. User hasn't already reviewed this product from this order
 */
export async function canUserReviewProduct({
  userId,
  productId,
  orderItemId,
}: {
  userId: string;
  productId: string;
  orderItemId: string;
}) {
  // Check if the order item exists, belongs to the user, and order is delivered
  const orderItemData = await db
    .select({
      id: orderItem.id,
      orderId: orderItem.orderId,
      orderStatus: order.status,
    })
    .from(orderItem)
    .innerJoin(order, eq(orderItem.orderId, order.id))
    .where(
      and(
        eq(orderItem.id, orderItemId),
        eq(orderItem.productId, productId),
        eq(order.userId, userId),
        eq(order.status, "delivered"),
      ),
    )
    .limit(1);

  if (orderItemData.length === 0) {
    return {
      canReview: false,
      reason: "Order not found or not delivered",
    };
  }

  // Check if user has already reviewed this product from this order item
  const existingReview = await db
    .select({ id: productReview.id })
    .from(productReview)
    .where(
      and(
        eq(productReview.userId, userId),
        eq(productReview.productId, productId),
        eq(productReview.orderItemId, orderItemId),
      ),
    )
    .limit(1);

  if (existingReview.length > 0) {
    return {
      canReview: false,
      reason: "You have already reviewed this product from this order",
      existingReviewId: existingReview[0]!.id,
    };
  }

  return {
    canReview: true,
    orderId: orderItemData[0]!.orderId,
  };
}

/**
 * Create a new product review
 */
export async function createProductReview({
  userId,
  productId,
  orderId,
  orderItemId,
  rating,
  reviewText,
}: {
  userId: string;
  productId: string;
  orderId: string;
  orderItemId: string;
  rating: number;
  reviewText?: string;
}) {
  // Validate rating (1-5)
  if (rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  // Verify user can review
  const canReview = await canUserReviewProduct({
    userId,
    productId,
    orderItemId,
  });

  if (!canReview.canReview) {
    throw new Error(canReview.reason || "Cannot create review");
  }

  // Create review
  const reviewId = crypto.randomUUID();
  await db.insert(productReview).values({
    id: reviewId,
    userId,
    productId,
    orderId,
    orderItemId,
    rating,
    reviewText: reviewText || null,
    isVerifiedPurchase: true,
  });

  // Update product rating and review count
  await updateProductRating(productId);

  return reviewId;
}

/**
 * Update an existing review (only within 30 days)
 */
export async function updateProductReview({
  reviewId,
  userId,
  rating,
  reviewText,
}: {
  reviewId: string;
  userId: string;
  rating?: number;
  reviewText?: string;
}) {
  // Get existing review
  const existingReview = await db
    .select()
    .from(productReview)
    .where(
      and(eq(productReview.id, reviewId), eq(productReview.userId, userId)),
    )
    .limit(1);

  if (existingReview.length === 0) {
    throw new Error("Review not found");
  }

  const review = existingReview[0]!;

  // Check if within 30 days
  const daysSinceCreation =
    (Date.now() - review.createdAt.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceCreation > 30) {
    throw new Error("Cannot edit review after 30 days");
  }

  // Validate rating if provided
  if (rating !== undefined && (rating < 1 || rating > 5)) {
    throw new Error("Rating must be between 1 and 5");
  }

  // Update review
  const updateData: { rating?: number; reviewText?: string } = {};
  if (rating !== undefined) updateData.rating = rating;
  if (reviewText !== undefined) updateData.reviewText = reviewText;

  await db
    .update(productReview)
    .set(updateData)
    .where(eq(productReview.id, reviewId));

  // Recalculate product rating if rating changed
  if (rating !== undefined) {
    await updateProductRating(review.productId);
  }

  return reviewId;
}

/**
 * Delete a review
 */
export async function deleteProductReview(reviewId: string, userId: string) {
  // Get review to get productId
  const existingReview = await db
    .select({ productId: productReview.productId })
    .from(productReview)
    .where(
      and(eq(productReview.id, reviewId), eq(productReview.userId, userId)),
    )
    .limit(1);

  if (existingReview.length === 0) {
    throw new Error("Review not found");
  }

  const productId = existingReview[0]!.productId;

  // Delete review
  await db.delete(productReview).where(eq(productReview.id, reviewId));

  // Update product rating
  await updateProductRating(productId);

  return true;
}

/**
 * Get reviews for a product with pagination
 */
export async function getProductReviews({
  productId,
  limit = 10,
  offset = 0,
  sortBy = "recent",
}: {
  productId: string;
  limit?: number;
  offset?: number;
  sortBy?: "recent" | "highest" | "lowest";
}) {
  let orderByClause;
  switch (sortBy) {
    case "highest":
      orderByClause = desc(productReview.rating);
      break;
    case "lowest":
      orderByClause = productReview.rating;
      break;
    case "recent":
    default:
      orderByClause = desc(productReview.createdAt);
      break;
  }

  const reviews = await db.query.productReview.findMany({
    where: eq(productReview.productId, productId),
    orderBy: orderByClause,
    limit,
    offset,
    with: {
      user: { columns: { id: true, name: true, image: true } },
    },
  });

  // Get total count
  const totalResult = await db
    .select({ count: count() })
    .from(productReview)
    .where(eq(productReview.productId, productId));

  return {
    reviews,
    total: totalResult[0]?.count || 0,
    hasMore: offset + reviews.length < (totalResult[0]?.count || 0),
  };
}

/**
 * Get reviews by a specific user
 */
export async function getUserReviews({
  userId,
  limit = 10,
  offset = 0,
}: {
  userId: string;
  limit?: number;
  offset?: number;
}) {
  const reviews = await db.query.productReview.findMany({
    where: eq(productReview.userId, userId),
    orderBy: desc(productReview.createdAt),
    limit,
    offset,
    with: {
      product: true,
    },
  });

  const totalResult = await db
    .select({ count: count() })
    .from(productReview)
    .where(eq(productReview.userId, userId));

  return {
    reviews,
    total: totalResult[0]?.count || 0,
  };
}

/**
 * Get a specific review
 */
export async function getReview(reviewId: string) {
  return await db.query.productReview.findFirst({
    where: eq(productReview.id, reviewId),
    with: {
      user: { columns: { id: true, name: true, image: true } },
      product: true,
    },
  });
}

/**
 * Recalculate and update product rating and review count
 */
export async function updateProductRating(productId: string) {
  // Calculate average rating and count
  const result = await db
    .select({
      avgRating: sql<number>`COALESCE(AVG(${productReview.rating}), 0)`,
      reviewCount: count(productReview.id),
    })
    .from(productReview)
    .where(eq(productReview.productId, productId));

  const { avgRating, reviewCount } = result[0]!;

  // Update product
  await db
    .update(product)
    .set({
      rating: Number(avgRating).toFixed(2),
      reviewCount: Number(reviewCount),
    })
    .where(eq(product.id, productId));

  return { avgRating, reviewCount };
}

/**
 * Get all products a user can review (delivered orders without reviews)
 */
export async function getReviewableProducts(userId: string) {
  const reviewableItems = await db
    .select({
      orderItemId: orderItem.id,
      orderId: order.id,
      orderNumber: order.orderNumber,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      deliveredAt: order.deliveredAt,
    })
    .from(orderItem)
    .innerJoin(order, eq(orderItem.orderId, order.id))
    .innerJoin(product, eq(orderItem.productId, product.id))
    .leftJoin(
      productReview,
      and(
        eq(productReview.orderItemId, orderItem.id),
        eq(productReview.userId, userId),
      ),
    )
    .where(
      and(
        eq(order.userId, userId),
        eq(order.status, "delivered"),
        sql`${productReview.id} IS NULL`, // No review exists
      ),
    )
    .orderBy(desc(order.deliveredAt));

  return reviewableItems;
}
