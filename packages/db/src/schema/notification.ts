import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// Notification type enum
export const notificationTypeEnum = pgEnum("notification_type", [
  "order_placed",
  "order_confirmed",
  "order_shipped",
  "order_delivered",
  "order_cancelled",
  "payment_received",
  "payment_failed",
  "vendor_new_order",
  "vendor_product_approved",
  "vendor_product_rejected",
  "stock_low",
  "system_announcement",
]);

// Notification status enum
export const notificationStatusEnum = pgEnum("notification_status", [
  "unread",
  "read",
  "archived",
]);

// Notification table
export const notification = pgTable(
  "notification",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, { onDelete: "cascade" }),

    type: notificationTypeEnum("type").notNull(),
    status: notificationStatusEnum("status").default("unread").notNull(),

    title: text("title").notNull(),
    message: text("message").notNull(),

    // Link to relevant resource
    resourceType: text("resource_type"), // "order", "product", "payment", etc.
    resourceId: text("resource_id"), // ID of the related resource
    actionUrl: text("action_url"), // URL to navigate when clicked

    // Metadata
    metadata: text("metadata"), // JSON string for additional data

    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("notification_userId_idx").on(table.userId),
    index("notification_status_idx").on(table.status),
    index("notification_type_idx").on(table.type),
    index("notification_createdAt_idx").on(table.createdAt),
  ],
).enableRLS();

// Relations
export const notificationRelations = relations(
  notification,
  ({ one }: any) => ({
    user: one(user, {
      fields: [notification.userId],
      references: [user.id],
    }),
  }),
);
