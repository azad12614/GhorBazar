import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  index,
  pgEnum,
  decimal,
  date,
} from "drizzle-orm/pg-core";
import { user, vendorProfile } from "./auth";

// Admin action type enum
export const adminActionTypeEnum = pgEnum("admin_action_type", [
  "user_suspend",
  "user_activate",
  "vendor_approve",
  "vendor_reject",
  "vendor_suspend",
  "product_approve",
  "product_reject",
  "order_update",
  "other",
]);

// Vendor verification status enum (also used in vendorProfile)
export const verificationStatusEnum = pgEnum("verification_status", [
  "pending",
  "approved",
  "rejected",
  "suspended",
]);

// Admin request status enum
export const adminRequestStatusEnum = pgEnum("admin_request_status", [
  "pending",
  "approved",
  "rejected",
]);

// Admin activity log table
export const adminActivityLog = pgTable(
  "admin_activity_log",
  {
    id: text("id").primaryKey(),
    adminId: text("admin_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    actionType: adminActionTypeEnum("action_type").notNull(),
    targetUserId: text("target_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    targetResourceId: text("target_resource_id"), // Can be product ID, order ID, etc.
    description: text("description").notNull(),
    metadata: text("metadata"), // JSON string for additional data
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("admin_activity_log_adminId_idx").on(table.adminId),
    index("admin_activity_log_targetUserId_idx").on(table.targetUserId),
    index("admin_activity_log_actionType_idx").on(table.actionType),
    index("admin_activity_log_createdAt_idx").on(table.createdAt),
  ],
).enableRLS();

// Vendor verification documents table
export const vendorDocument = pgTable(
  "vendor_document",
  {
    id: text("id").primaryKey(),
    vendorProfileId: text("vendor_profile_id")
      .notNull()
      .references(() => vendorProfile.id, { onDelete: "cascade" }),
    documentType: text("document_type").notNull(), // "trade_license", "nid", "tax_certificate", etc.
    documentUrl: text("document_url").notNull(),
    documentNumber: text("document_number"),
    verificationStatus: verificationStatusEnum("verification_status")
      .default("pending")
      .notNull(),
    rejectionReason: text("rejection_reason"),
    verifiedBy: text("verified_by").references(() => user.id, {
      onDelete: "set null",
    }),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("vendor_document_vendorProfileId_idx").on(table.vendorProfileId),
    index("vendor_document_verificationStatus_idx").on(
      table.verificationStatus,
    ),
  ],
).enableRLS();

// Platform settings table (for admin to configure platform-wide settings)
export const platformSetting = pgTable(
  "platform_setting",
  {
    id: text("id").primaryKey(),
    key: text("key").notNull().unique(),
    value: text("value").notNull(),
    description: text("description"),
    updatedBy: text("updated_by").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("platform_setting_key_idx").on(table.key)],
).enableRLS();

// Admin request table (for users to request admin access)
export const adminRequest = pgTable(
  "admin_request",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" })
      .unique(), // Each user can only have one request
    reason: text("reason").notNull(),
    status: adminRequestStatusEnum("status").default("pending").notNull(),
    reviewedBy: text("reviewed_by").references(() => user.id, {
      onDelete: "set null",
    }),
    reviewedAt: timestamp("reviewed_at"),
    rejectionReason: text("rejection_reason"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("admin_request_userId_idx").on(table.userId),
    index("admin_request_status_idx").on(table.status),
  ],
).enableRLS();

// Payout status enum
export const payoutStatusEnum = pgEnum("payout_status", ["pending", "paid"]);

// Vendor payout table (US-6.5)
export const vendorPayout = pgTable(
  "vendor_payout",
  {
    id: text("id").primaryKey(),
    vendorId: text("vendor_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    periodStart: date("period_start").notNull(),
    periodEnd: date("period_end").notNull(),
    totalSales: decimal("total_sales", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    commissionRate: decimal("commission_rate", { precision: 5, scale: 2 })
      .notNull()
      .default("5.00"),
    commissionAmount: decimal("commission_amount", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    netPayout: decimal("net_payout", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    orderCount: text("order_count").notNull().default("0"),
    status: payoutStatusEnum("status").default("pending").notNull(),
    paidAt: timestamp("paid_at"),
    paidBy: text("paid_by").references(() => user.id, {
      onDelete: "set null",
    }),
    paymentReference: text("payment_reference"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("vendor_payout_vendorId_idx").on(table.vendorId),
    index("vendor_payout_status_idx").on(table.status),
    index("vendor_payout_period_idx").on(table.periodStart, table.periodEnd),
  ],
).enableRLS();

// Relations
export const vendorPayoutRelations = relations(
  vendorPayout,
  ({ one }: any) => ({
    vendor: one(user, {
      fields: [vendorPayout.vendorId],
      references: [user.id],
    }),
    payer: one(user, {
      fields: [vendorPayout.paidBy],
      references: [user.id],
    }),
  }),
);

export const adminActivityLogRelations = relations(
  adminActivityLog,
  ({ one }: any) => ({
    admin: one(user, {
      fields: [adminActivityLog.adminId],
      references: [user.id],
    }),
    targetUser: one(user, {
      fields: [adminActivityLog.targetUserId],
      references: [user.id],
    }),
  }),
);

export const vendorDocumentRelations = relations(
  vendorDocument,
  ({ one }: any) => ({
    vendorProfile: one(vendorProfile, {
      fields: [vendorDocument.vendorProfileId],
      references: [vendorProfile.id],
    }),
    verifier: one(user, {
      fields: [vendorDocument.verifiedBy],
      references: [user.id],
    }),
  }),
);

export const platformSettingRelations = relations(
  platformSetting,
  ({ one }: any) => ({
    updater: one(user, {
      fields: [platformSetting.updatedBy],
      references: [user.id],
    }),
  }),
);

export const adminRequestRelations = relations(
  adminRequest,
  ({ one }: any) => ({
    user: one(user, {
      fields: [adminRequest.userId],
      references: [user.id],
    }),
    reviewer: one(user, {
      fields: [adminRequest.reviewedBy],
      references: [user.id],
    }),
  }),
);
