import { eq, and, sql } from "drizzle-orm";
import { db } from "../index";
import { wishlist } from "../schema/wishlist";
import { product } from "../schema/products";

/**
 * Add product to wishlist
 */
export async function addToWishlist(userId: string, productId: string) {
  // Check if product exists and is active
  const productData = await db.query.product.findFirst({
    where: eq(product.id, productId),
  });

  if (!productData) {
    throw new Error("Product not found");
  }

  // Check if already in wishlist
  const existing = await db.query.wishlist.findFirst({
    where: and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)),
  });

  if (existing) {
    return existing; // Already in wishlist, return existing
  }

  // Add to wishlist
  const newWishlistItem = await db
    .insert(wishlist)
    .values({
      id: crypto.randomUUID(),
      userId,
      productId,
    })
    .returning();

  return newWishlistItem[0];
}

/**
 * Remove product from wishlist
 */
export async function removeFromWishlist(userId: string, productId: string) {
  await db
    .delete(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)));
}

/**
 * Toggle wishlist (add if not present, remove if present)
 */
export async function toggleWishlist(userId: string, productId: string) {
  const existing = await db.query.wishlist.findFirst({
    where: and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)),
  });

  if (existing) {
    await removeFromWishlist(userId, productId);
    return { inWishlist: false };
  }

  await addToWishlist(userId, productId);
  return { inWishlist: true };
}

/**
 * Get user's wishlist
 */
export async function getUserWishlist(userId: string) {
  const items = await db.query.wishlist.findMany({
    where: eq(wishlist.userId, userId),
    with: {
      product: {
        columns: {
          id: true,
          name: true,
          slug: true,
          thumbnailUrl: true,
          price: true,
          salePrice: true,
          stockQuantity: true,
          reservedStock: true,
          status: true,
          brand: true,
        },
      },
    },
    orderBy: (wishlist, { desc }) => [desc(wishlist.createdAt)],
  });

  return items;
}

/**
 * Check if product is in user's wishlist
 */
export async function isInWishlist(
  userId: string,
  productId: string,
): Promise<boolean> {
  const item = await db.query.wishlist.findFirst({
    where: and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)),
  });

  return !!item;
}

/**
 * Get wishlist count for user
 */
export async function getWishlistCount(userId: string): Promise<number> {
  const items = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(wishlist)
    .where(eq(wishlist.userId, userId));

  return items[0]?.count || 0;
}
