import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  index,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { product } from "./products";
import { order, orderItem } from "./order";

// Product review table - simplified version for US-9.1
export const productReview = pgTable(
  "product_review",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "restrict" }), // Verify purchase
    orderItemId: text("order_item_id")
      .notNull()
      .references(() => orderItem.id, { onDelete: "restrict" }),

    // Review content
    rating: integer("rating").notNull(), // 1-5 stars (required)
    reviewText: text("review_text"), // Optional written review

    // Verification
    isVerifiedPurchase: boolean("is_verified_purchase").default(true).notNull(),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("product_review_productId_idx").on(table.productId),
    index("product_review_userId_idx").on(table.userId),
    index("product_review_orderId_idx").on(table.orderId),
    index("product_review_rating_idx").on(table.rating),
    index("product_review_createdAt_idx").on(table.createdAt),
    // Ensure one review per product per order item
    index("product_review_unique_idx").on(
      table.userId,
      table.productId,
      table.orderItemId,
    ),
  ],
).enableRLS();

// Relations
export const productReviewRelations = relations(
  productReview,
  ({ one }: any) => ({
    product: one(product, {
      fields: [productReview.productId],
      references: [product.id],
    }),
    user: one(user, {
      fields: [productReview.userId],
      references: [user.id],
    }),
    order: one(order, {
      fields: [productReview.orderId],
      references: [order.id],
    }),
    orderItem: one(orderItem, {
      fields: [productReview.orderItemId],
      references: [orderItem.id],
    }),
  }),
);
