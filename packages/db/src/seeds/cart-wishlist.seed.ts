import type { product } from "../schema";
import { db } from "../index";
import { cart, cartItem, wishlist } from "../schema";
import { seedRecord } from "./seed-record";

export async function seedCartAndWishlist(context: {
  buyerId: string;
  productRecords: (typeof product.$inferSelect)[];
}) {
  console.log("🛒 Creating cart with items...");

  const { buyerId, productRecords } = context;

  const cartId = crypto.randomUUID();
  await db.insert(cart).values({
    id: cartId,
    userId: buyerId,
  });

  const cartItems = [
    {
      id: crypto.randomUUID(),
      cartId,
      productId: seedRecord(productRecords, 4).id,
      quantity: 20,
      priceAtAdd: "500.00",
      salePriceAtAdd: "480.00",
    },
    {
      id: crypto.randomUUID(),
      cartId,
      productId: seedRecord(productRecords, 2).id,
      quantity: 2000,
      priceAtAdd: "9.50",
      salePriceAtAdd: null,
    },
  ];

  await db.insert(cartItem).values(cartItems.filter((i) => i.productId));
  console.log(`✅ Created cart with items`);

  console.log("❤️  Creating wishlist items...");

  const wishlistItems = [
    {
      id: crypto.randomUUID(),
      userId: buyerId,
      productId: seedRecord(productRecords, 0).id,
    },
    {
      id: crypto.randomUUID(),
      userId: buyerId,
      productId: seedRecord(productRecords, 10).id,
    },
    {
      id: crypto.randomUUID(),
      userId: buyerId,
      productId: seedRecord(productRecords, 13).id,
    },
  ];

  await db.insert(wishlist).values(wishlistItems.filter((i) => i.productId));
  console.log(`✅ Created wishlist items`);
}
