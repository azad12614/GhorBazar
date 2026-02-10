import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  pgTable,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { product } from "./products";

// Wishlist table - many-to-many relationship between users and products
export const wishlist = pgTable(
  "wishlist",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references((): AnyPgColumn => product.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("wishlist_userId_idx").on(table.userId),
    index("wishlist_productId_idx").on(table.productId),
    // Ensure a user can only add a product to wishlist once
    unique("wishlist_unique_user_product").on(table.userId, table.productId),
  ],
).enableRLS();

// Relations
export const wishlistRelations = relations(wishlist, ({ one }: any) => ({
  user: one(user, {
    fields: [wishlist.userId],
    references: [user.id],
  }),
  product: one(product, {
    fields: [wishlist.productId],
    references: [product.id],
  }),
}));
