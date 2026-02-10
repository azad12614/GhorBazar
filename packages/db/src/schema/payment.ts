import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  decimal,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { order } from "./order";

// Payment status enum
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "processing",
  "completed",
  "failed",
  "cancelled",
  "refunded",
  "partially_refunded",
]);

// Payment method enum
export const paymentMethodEnum = pgEnum("payment_method", [
  "cod", // Cash on Delivery
  "bkash", // bKash mobile wallet
  "nagad", // Nagad mobile wallet
  "rocket", // Rocket mobile wallet
  "card", // Credit/Debit card
  "bank_transfer", // Direct bank transfer
]);

// Payment table
export const payment = pgTable(
  "payment",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .unique()
      .references((): AnyPgColumn => order.id, { onDelete: "restrict" }),
    userId: text("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, { onDelete: "restrict" }),

    // Payment details
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    status: paymentStatusEnum("status").default("pending").notNull(),

    // Amounts
    amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
    refundedAmount: decimal("refunded_amount", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),

    // External payment gateway details
    transactionId: text("transaction_id"), // Transaction ID from payment gateway
    gatewayResponse: text("gateway_response"), // JSON string of gateway response

    // Payment verification
    verifiedAt: timestamp("verified_at"),
    verifiedBy: text("verified_by").references((): AnyPgColumn => user.id, {
      onDelete: "set null",
    }), // Admin who verified COD/manual payments

    // Metadata
    payerPhone: text("payer_phone"), // Phone number used for mobile wallet payments
    payerEmail: text("payer_email"),
    notes: text("notes"),

    // Failure tracking
    failureReason: text("failure_reason"),
    failedAt: timestamp("failed_at"),

    // Refund tracking
    refundReason: text("refund_reason"),
    refundTransactionId: text("refund_transaction_id"),
    refundPayerPhone: text("refund_payer_phone"),
    refundedAt: timestamp("refunded_at"),
    refundedBy: text("refunded_by").references((): AnyPgColumn => user.id, {
      onDelete: "set null",
    }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("payment_orderId_idx").on(table.orderId),
    index("payment_userId_idx").on(table.userId),
    index("payment_status_idx").on(table.status),
    index("payment_paymentMethod_idx").on(table.paymentMethod),
    index("payment_transactionId_idx").on(table.transactionId),
    index("payment_createdAt_idx").on(table.createdAt),
  ],
).enableRLS();

// Relations
export const paymentRelations = relations(payment, ({ one }: any) => ({
  order: one(order, {
    fields: [payment.orderId],
    references: [order.id],
  }),
  user: one(user, {
    fields: [payment.userId],
    references: [user.id],
  }),
  verifier: one(user, {
    fields: [payment.verifiedBy],
    references: [user.id],
  }),
  refunder: one(user, {
    fields: [payment.refundedBy],
    references: [user.id],
  }),
}));
