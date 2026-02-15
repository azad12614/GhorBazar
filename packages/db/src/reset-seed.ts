import { db } from "./index";
import {
  category,
  subcategory,
  product,
  banner,
  featuredProduct,
  user,
  vendorProfile,
  vendorDocument,
  account,
  session,
  productImage,
  buyerProfile,
  buyerAddress,
  cart,
  cartItem,
  order,
  orderItem,
  orderTracking,
  payment,
  wishlist,
  notification,
  productReview,
  vendorPayout,
} from "./schema";

async function resetAndSeed() {
  console.log("🗑️  Clearing existing data...");

  // Clear in reverse order of dependencies
  await db.delete(notification);
  await db.delete(productReview);
  await db.delete(wishlist);
  await db.delete(payment);
  await db.delete(orderTracking);
  await db.delete(orderItem);
  await db.delete(order);
  await db.delete(cartItem);
  await db.delete(cart);
  await db.delete(buyerAddress);
  await db.delete(buyerProfile);
  await db.delete(featuredProduct);
  await db.delete(banner);
  await db.delete(productImage);
  await db.delete(product);
  await db.delete(subcategory);
  await db.delete(category);
  await db.delete(vendorPayout);
  await db.delete(vendorDocument);
  await db.delete(vendorProfile);
  await db.delete(session);
  await db.delete(account);
  await db.delete(user);

  console.log("✅ Cleared all existing data\n");

  // Now run the seed
  const { seed } = await import("./seed");
  await seed();
}

resetAndSeed()
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
