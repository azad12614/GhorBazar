import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  integer,
  decimal,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { product } from "./products";
import { payment } from "./payment";

// Order status enum
export const orderNumberSequence = pgSequence("order_number_seq");

export const orderStatusEnum = pgEnum("order_status", [
  "pending", // Order created, awaiting payment
  "payment_pending", // Awaiting payment confirmation
  "payment_confirmed", // Payment confirmed, awaiting vendor processing
  "processing", // Vendor is processing the order
  "ready_to_ship", // Order is packed and ready for pickup
  "shipped", // Order has been handed to delivery
  "in_transit", // Order is on the way
  "out_for_delivery", // Order is out for final delivery
  "delivered", // Order delivered successfully
  "cancelled", // Order cancelled by buyer/vendor
  "refund_requested", // Buyer requested refund
  "refunded", // Order refunded
  "failed", // Order failed for any reason
]);

// Order item status enum
export const orderItemStatusEnum = pgEnum("order_item_status", [
  "pending",
  "confirmed",
  "cancelled",
  "refunded",
]);

// Main order table
export const order = pgTable(
  "order",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(), // Human-readable order number (e.g., ORD-2024-00001)

    // User relationship
    userId: text("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, { onDelete: "restrict" }),

    // Order status
    status: orderStatusEnum("status").default("pending").notNull(),

    // Pricing
    subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(), // Sum of all items
    deliveryFee: decimal("delivery_fee", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),
    tax: decimal("tax", { precision: 12, scale: 2 }).default("0").notNull(),
    discount: decimal("discount", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),
    total: decimal("total", { precision: 12, scale: 2 }).notNull(), // subtotal + deliveryFee + tax - discount

    // Delivery information (snapshot from buyerAddress at time of order)
    deliveryFullName: text("delivery_full_name").notNull(),
    deliveryPhoneNumber: text("delivery_phone_number").notNull(),
    deliveryAddressLine1: text("delivery_address_line_1").notNull(),
    deliveryAddressLine2: text("delivery_address_line_2"),
    deliveryCity: text("delivery_city").notNull(),
    deliveryDistrict: text("delivery_district").notNull(),
    deliveryPostalCode: text("delivery_postal_code"),

    // Special instructions
    notes: text("notes"), // Buyer's notes to vendor

    // Tracking
    estimatedDeliveryDate: timestamp("estimated_delivery_date"),
    deliveredAt: timestamp("delivered_at"),
    cancelledAt: timestamp("cancelled_at"),
    cancellationReason: text("cancellation_reason"),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("order_userId_idx").on(table.userId),
    index("order_status_idx").on(table.status),
    index("order_orderNumber_idx").on(table.orderNumber),
    index("order_createdAt_idx").on(table.createdAt),
  ],
).enableRLS();

// Order items table - each order can have multiple items from multiple vendors
export const orderItem = pgTable(
  "order_item",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references((): AnyPgColumn => order.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references((): AnyPgColumn => product.id, { onDelete: "restrict" }),
    vendorId: text("vendor_id")
      .notNull()
      .references((): AnyPgColumn => user.id, { onDelete: "restrict" }),

    // Item details (snapshot at time of purchase)
    productName: text("product_name").notNull(),
    productSlug: text("product_slug").notNull(),
    thumbnailUrl: text("thumbnail_url"),

    // Pricing and quantity
    quantity: integer("quantity").notNull(),
    unitPrice: decimal("unit_price", { precision: 12, scale: 2 }).notNull(), // Price per unit at purchase time
    salePrice: decimal("sale_price", { precision: 12, scale: 2 }), // Sale price at purchase time
    subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(), // quantity * (salePrice || unitPrice)

    // Item status (can differ from overall order status)
    status: orderItemStatusEnum("status").default("pending").notNull(),

    // Stock reservation
    stockReservedAt: timestamp("stock_reserved_at"),
    stockReleasedAt: timestamp("stock_released_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("order_item_orderId_idx").on(table.orderId),
    index("order_item_productId_idx").on(table.productId),
    index("order_item_vendorId_idx").on(table.vendorId),
    index("order_item_status_idx").on(table.status),
  ],
).enableRLS();

// Order tracking/history table - stores all status changes
export const orderTracking = pgTable(
  "order_tracking",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references((): AnyPgColumn => order.id, { onDelete: "cascade" }),
    status: orderStatusEnum("status").notNull(),
    notes: text("notes"), // Additional information about this status change
    location: text("location"), // Current location for in_transit status
    updatedBy: text("updated_by").references((): AnyPgColumn => user.id, {
      onDelete: "set null",
    }), // Admin or vendor who made the change
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("order_tracking_orderId_idx").on(table.orderId),
    index("order_tracking_createdAt_idx").on(table.createdAt),
  ],
).enableRLS();

// Relations
export const orderRelations = relations(order, ({ one, many }) => ({
  user: one(user, {
    fields: [order.userId],
    references: [user.id],
  }),
  items: many(orderItem),
  tracking: many(orderTracking),
  payment: one(payment, {
    fields: [order.id],
    references: [payment.orderId],
  }),
}));

export const orderItemRelations = relations(orderItem, ({ one }) => ({
  order: one(order, {
    fields: [orderItem.orderId],
    references: [order.id],
  }),
  product: one(product, {
    fields: [orderItem.productId],
    references: [product.id],
  }),
  vendor: one(user, {
    fields: [orderItem.vendorId],
    references: [user.id],
  }),
}));

export const orderTrackingRelations = relations(orderTracking, ({ one }) => ({
  order: one(order, {
    fields: [orderTracking.orderId],
    references: [order.id],
  }),
  updater: one(user, {
    fields: [orderTracking.updatedBy],
    references: [user.id],
  }),
}));
