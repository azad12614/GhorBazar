import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  pgTable,
  text,
  timestamp,
  integer,
  decimal,
  unique,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { product } from "./products";

// Cart table - one cart per user
export const cart = pgTable(
  "cart",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references((): AnyPgColumn => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("cart_userId_idx").on(table.userId)],
).enableRLS();

// Cart items table - many items per cart
export const cartItem = pgTable(
  "cart_item",
  {
    id: text("id").primaryKey(),
    cartId: text("cart_id")
      .notNull()
      .references((): AnyPgColumn => cart.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references((): AnyPgColumn => product.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    // Store price at time of adding to cart for price change detection
    priceAtAdd: decimal("price_at_add", { precision: 12, scale: 2 }).notNull(),
    salePriceAtAdd: decimal("sale_price_at_add", { precision: 12, scale: 2 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("cart_item_cartId_idx").on(table.cartId),
    index("cart_item_productId_idx").on(table.productId),
    // Ensure a product can only be in a cart once
    unique("cart_item_unique_product").on(table.cartId, table.productId),
  ],
).enableRLS();

// Relations
export const cartRelations = relations(cart, ({ one, many }: any) => ({
  user: one(user, {
    fields: [cart.userId],
    references: [user.id],
  }),
  items: many(cartItem),
}));

export const cartItemRelations = relations(cartItem, ({ one }: any) => ({
  cart: one(cart, {
    fields: [cartItem.cartId],
    references: [cart.id],
  }),
  product: one(product, {
    fields: [cartItem.productId],
    references: [product.id],
  }),
}));
