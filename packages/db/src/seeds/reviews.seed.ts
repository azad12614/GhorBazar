import { db } from "../index";
import { productReview } from "../schema";

interface SeedReviewsContext {
  buyerId: string;
  orderId: string;
  orderItems: {
    id: string;
    productId: string;
  }[];
}

export async function seedReviews(context: SeedReviewsContext) {
  console.log("⭐ Seeding product reviews...");

  const { buyerId, orderId, orderItems } = context;

  const reviews = [
    {
      productId: orderItems[0]?.productId,
      orderItemId: orderItems[0]?.id,
      rating: 5,
      reviewText:
        "Excellent quality! The product arrived on time and exceeded my expectations. Highly recommended for construction work.",
    },
    {
      productId: orderItems[1]?.productId,
      orderItemId: orderItems[1]?.id,
      rating: 4,
      reviewText:
        "Good product with decent quality. Delivery was prompt. Would buy again.",
    },
    orderItems.length > 2
      ? {
          productId: orderItems[2]?.productId,
          orderItemId: orderItems[2]?.id,
          rating: 5,
          reviewText:
            "Perfect for my construction project. The vendor was professional and the material quality is top-notch.",
        }
      : null,
  ].filter(Boolean);

  const reviewRecords = [];
  for (const review of reviews) {
    if (!review?.productId || !review?.orderItemId) continue;

    const reviewRecord = await db
      .insert(productReview)
      .values({
        id: crypto.randomUUID(),
        productId: review.productId,
        userId: buyerId,
        orderId: orderId,
        orderItemId: review.orderItemId,
        rating: review.rating,
        reviewText: review.reviewText,
        isVerifiedPurchase: true,
      })
      .returning();

    reviewRecords.push(reviewRecord[0]);
  }

  console.log(`✅ Created ${reviewRecords.length} product reviews`);
  return reviewRecords;
}
