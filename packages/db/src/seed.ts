#!/usr/bin/env bun
/**
 * Main Database Seed Script
 * Orchestrates all modular seed files
 * Run with: bun packages/db/src/seed.ts
 */

import { seedCategories } from "./seeds/categories.seed";
import { seedVendors } from "./seeds/vendors.seed";
import { seedBuyers } from "./seeds/buyers.seed";
import { seedProducts } from "./seeds/products.seed";
import { seedBanners } from "./seeds/banners.seed";
import { seedOrders } from "./seeds/orders.seed";
import { seedCartAndWishlist } from "./seeds/cart-wishlist.seed";
import { seedNotifications } from "./seeds/notifications.seed";
import { seedReviews } from "./seeds/reviews.seed";
import { seedDemoAccounts } from "./seeds/demo-accounts.seed";

export async function seed() {
  console.log("🌱 Starting database seeding...\n");

  try {
    // 1. Categories & Subcategories
    const { categories, subcategories } = await seedCategories();

    // 2. Vendors
    const vendors = await seedVendors();

    // 3. Products
    const productRecords = await seedProducts({
      categories,
      subcategories,
      vendors,
    });

    // 4. Banners & Featured Products
    await seedBanners(productRecords);

    // 5. Buyers
    const { buyerId } = await seedBuyers();

    // 6. Orders & Payments
    const { orderId, orderNumber, orderItems } = await seedOrders({
      buyerId,
      productRecords,
      vendorRecords: vendors,
    });

    // 7. Product Reviews
    await seedReviews({
      buyerId,
      orderId,
      orderItems,
    });

    // 8. Cart & Wishlist
    await seedCartAndWishlist({ buyerId, productRecords });

    // 9. Notifications
    await seedNotifications({
      buyerId,
      vendorRecords: vendors,
      orderId,
      orderNumber,
    });

    // 10. Logins for the demo buyer, vendor and admin
    await seedDemoAccounts();

    console.log("\n✨ Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   • ${vendors.length} Vendors`);
    console.log(`   • ${categories.length} Categories`);
    console.log(`   • ${subcategories.length} Subcategories`);
    console.log(`   • ${productRecords.length} Products`);
    console.log(`   • 1 Buyer with cart & wishlist`);
    console.log(`   • 1 Sample order with reviews`);
    console.log(`   • Banners & Featured products`);
    console.log(`   • Notifications`);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .catch((error) => {
      console.error("Failed to seed database:", error);
      process.exit(1);
    })
    .finally(() => {
      process.exit(0);
    });
}
