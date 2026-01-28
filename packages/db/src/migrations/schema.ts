/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unused-vars */
import {
  pgTable,
  index,
  foreignKey,
  text,
  timestamp,
  unique,
  numeric,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const adminActionType = pgEnum("admin_action_type", [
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
export const bannerPosition = pgEnum("banner_position", [
  "hero",
  "side_top",
  "side_bottom",
]);
export const otpType = pgEnum("otp_type", [
  "email_verification",
  "password_reset",
]);
export const productStatus = pgEnum("product_status", [
  "draft",
  "active",
  "inactive",
  "out_of_stock",
]);
export const sectionType = pgEnum("section_type", [
  "featured",
  "popular",
  "deal",
]);
export const unitType = pgEnum("unit_type", [
  "piece",
  "bag",
  "kg",
  "gram",
  "ton",
  "sqft",
  "cft",
  "meter",
  "liter",
  "gallon",
]);
export const userRole = pgEnum("user_role", ["buyer", "vendor", "admin"]);
export const verificationStatus = pgEnum("verification_status", [
  "pending",
  "approved",
  "rejected",
  "suspended",
]);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey().notNull(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      mode: "string",
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      mode: "string",
    }),
    scope: text(),
    password: text(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" }).notNull(),
  },
  (table) => [
    index("account_userId_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "account_user_id_user_id_fk",
    }).onDelete("cascade"),
  ],
);

export const session = pgTable(
  "session",
  {
    id: text().primaryKey().notNull(),
    expiresAt: timestamp("expires_at", { mode: "string" }).notNull(),
    token: text().notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id").notNull(),
  },
  (table) => [
    index("session_userId_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "session_user_id_user_id_fk",
    }).onDelete("cascade"),
    unique("session_token_unique").on(table.token),
  ],
);

export const adminActivityLog = pgTable(
  "admin_activity_log",
  {
    id: text().primaryKey().notNull(),
    adminId: text("admin_id").notNull(),
    actionType: adminActionType("action_type").notNull(),
    targetUserId: text("target_user_id"),
    targetResourceId: text("target_resource_id"),
    description: text().notNull(),
    metadata: text(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("admin_activity_log_actionType_idx").using(
      "btree",
      table.actionType.asc().nullsLast().op("enum_ops"),
    ),
    index("admin_activity_log_adminId_idx").using(
      "btree",
      table.adminId.asc().nullsLast().op("text_ops"),
    ),
    index("admin_activity_log_createdAt_idx").using(
      "btree",
      table.createdAt.asc().nullsLast().op("timestamp_ops"),
    ),
    index("admin_activity_log_targetUserId_idx").using(
      "btree",
      table.targetUserId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.adminId],
      foreignColumns: [user.id],
      name: "admin_activity_log_admin_id_user_id_fk",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.targetUserId],
      foreignColumns: [user.id],
      name: "admin_activity_log_target_user_id_user_id_fk",
    }).onDelete("set null"),
  ],
);

export const platformSetting = pgTable(
  "platform_setting",
  {
    id: text().primaryKey().notNull(),
    key: text().notNull(),
    value: text().notNull(),
    description: text(),
    updatedBy: text("updated_by"),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("platform_setting_key_idx").using(
      "btree",
      table.key.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.updatedBy],
      foreignColumns: [user.id],
      name: "platform_setting_updated_by_user_id_fk",
    }).onDelete("set null"),
    unique("platform_setting_key_unique").on(table.key),
  ],
);

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey().notNull(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp("expires_at", { mode: "string" }).notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    type: otpType(),
  },
  (table) => [
    index("verification_identifier_idx").using(
      "btree",
      table.identifier.asc().nullsLast().op("text_ops"),
    ),
  ],
);

export const vendorDocument = pgTable(
  "vendor_document",
  {
    id: text().primaryKey().notNull(),
    vendorProfileId: text("vendor_profile_id").notNull(),
    documentType: text("document_type").notNull(),
    documentUrl: text("document_url").notNull(),
    documentNumber: text("document_number"),
    verificationStatus: verificationStatus("verification_status")
      .default("pending")
      .notNull(),
    rejectionReason: text("rejection_reason"),
    verifiedBy: text("verified_by"),
    verifiedAt: timestamp("verified_at", { mode: "string" }),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vendor_document_vendorProfileId_idx").using(
      "btree",
      table.vendorProfileId.asc().nullsLast().op("text_ops"),
    ),
    index("vendor_document_verificationStatus_idx").using(
      "btree",
      table.verificationStatus.asc().nullsLast().op("enum_ops"),
    ),
    foreignKey({
      columns: [table.vendorProfileId],
      foreignColumns: [vendorProfile.id],
      name: "vendor_document_vendor_profile_id_vendor_profile_id_fk",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.verifiedBy],
      foreignColumns: [user.id],
      name: "vendor_document_verified_by_user_id_fk",
    }).onDelete("set null"),
  ],
);

export const product = pgTable(
  "product",
  {
    id: text().primaryKey().notNull(),
    vendorId: text("vendor_id").notNull(),
    categoryId: text("category_id").notNull(),
    subcategoryId: text("subcategory_id"),
    name: text().notNull(),
    slug: text().notNull(),
    description: text(),
    specifications: text(),
    brand: text(),
    price: numeric({ precision: 12, scale: 2 }).notNull(),
    salePrice: numeric("sale_price", { precision: 12, scale: 2 }),
    stockQuantity: integer("stock_quantity").default(0).notNull(),
    unitType: unitType("unit_type").default("piece").notNull(),
    minimumOrderQuantity: integer("minimum_order_quantity")
      .default(1)
      .notNull(),
    status: productStatus().default("draft").notNull(),
    viewCount: integer("view_count").default(0).notNull(),
    thumbnailUrl: text("thumbnail_url"),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("product_categoryId_idx").using(
      "btree",
      table.categoryId.asc().nullsLast().op("text_ops"),
    ),
    index("product_createdAt_idx").using(
      "btree",
      table.createdAt.asc().nullsLast().op("timestamp_ops"),
    ),
    index("product_slug_idx").using(
      "btree",
      table.slug.asc().nullsLast().op("text_ops"),
    ),
    index("product_status_idx").using(
      "btree",
      table.status.asc().nullsLast().op("enum_ops"),
    ),
    index("product_subcategoryId_idx").using(
      "btree",
      table.subcategoryId.asc().nullsLast().op("text_ops"),
    ),
    index("product_vendorId_idx").using(
      "btree",
      table.vendorId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.categoryId],
      foreignColumns: [category.id],
      name: "product_category_id_category_id_fk",
    }).onDelete("restrict"),
    foreignKey({
      columns: [table.subcategoryId],
      foreignColumns: [subcategory.id],
      name: "product_subcategory_id_subcategory_id_fk",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.vendorId],
      foreignColumns: [user.id],
      name: "product_vendor_id_user_id_fk",
    }).onDelete("cascade"),
  ],
);

export const category = pgTable(
  "category",
  {
    id: text().primaryKey().notNull(),
    name: text().notNull(),
    slug: text().notNull(),
    description: text(),
    icon: text(),
    image: text(),
    displayOrder: integer("display_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("category_isActive_idx").using(
      "btree",
      table.isActive.asc().nullsLast().op("bool_ops"),
    ),
    index("category_slug_idx").using(
      "btree",
      table.slug.asc().nullsLast().op("text_ops"),
    ),
    unique("category_name_unique").on(table.name),
    unique("category_slug_unique").on(table.slug),
  ],
);

export const user = pgTable(
  "user",
  {
    id: text().primaryKey().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text(),
    termsAcceptedAt: timestamp("terms_accepted_at", { mode: "string" }),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    role: userRole().default("buyer").notNull(),
  },
  (table) => [unique("user_email_unique").on(table.email)],
);

export const buyerAddress = pgTable(
  "buyer_address",
  {
    id: text().primaryKey().notNull(),
    userId: text("user_id").notNull(),
    label: text().notNull(),
    fullName: text("full_name").notNull(),
    phoneNumber: text("phone_number").notNull(),
    addressLine1: text("address_line_1").notNull(),
    addressLine2: text("address_line_2"),
    city: text().notNull(),
    district: text().notNull(),
    postalCode: text("postal_code"),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("buyer_address_isDefault_idx").using(
      "btree",
      table.isDefault.asc().nullsLast().op("bool_ops"),
    ),
    index("buyer_address_userId_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "buyer_address_user_id_user_id_fk",
    }).onDelete("cascade"),
  ],
);

export const subcategory = pgTable(
  "subcategory",
  {
    id: text().primaryKey().notNull(),
    categoryId: text("category_id").notNull(),
    name: text().notNull(),
    slug: text().notNull(),
    description: text(),
    displayOrder: integer("display_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("subcategory_categoryId_idx").using(
      "btree",
      table.categoryId.asc().nullsLast().op("text_ops"),
    ),
    index("subcategory_isActive_idx").using(
      "btree",
      table.isActive.asc().nullsLast().op("bool_ops"),
    ),
    index("subcategory_slug_idx").using(
      "btree",
      table.slug.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.categoryId],
      foreignColumns: [category.id],
      name: "subcategory_category_id_category_id_fk",
    }).onDelete("cascade"),
  ],
);

export const buyerProfile = pgTable(
  "buyer_profile",
  {
    id: text().primaryKey().notNull(),
    userId: text("user_id").notNull(),
    phoneNumber: text("phone_number"),
    dateOfBirth: timestamp("date_of_birth", { mode: "string" }),
    profilePicture: text("profile_picture"),
    lastLoginAt: timestamp("last_login_at", { mode: "string" }),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("buyer_profile_userId_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "buyer_profile_user_id_user_id_fk",
    }).onDelete("cascade"),
    unique("buyer_profile_user_id_unique").on(table.userId),
  ],
);

export const productImage = pgTable(
  "product_image",
  {
    id: text().primaryKey().notNull(),
    productId: text("product_id").notNull(),
    url: text().notNull(),
    altText: text("alt_text"),
    displayOrder: integer("display_order").default(0).notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("product_image_displayOrder_idx").using(
      "btree",
      table.displayOrder.asc().nullsLast().op("int4_ops"),
    ),
    index("product_image_productId_idx").using(
      "btree",
      table.productId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.productId],
      foreignColumns: [product.id],
      name: "product_image_product_id_product_id_fk",
    }).onDelete("cascade"),
  ],
);

export const vendorProfile = pgTable(
  "vendor_profile",
  {
    id: text().primaryKey().notNull(),
    userId: text("user_id").notNull(),
    businessName: text("business_name").notNull(),
    contactPhone: text("contact_phone").notNull(),
    contactAddress: text("contact_address"),
    verificationStatus: text("verification_status")
      .default("pending")
      .notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vendor_profile_userId_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "vendor_profile_user_id_user_id_fk",
    }).onDelete("cascade"),
    unique("vendor_profile_user_id_unique").on(table.userId),
  ],
);

export const banner = pgTable(
  "banner",
  {
    id: text().primaryKey().notNull(),
    title: text().notNull(),
    subtitle: text(),
    imageUrl: text("image_url").notNull(),
    linkUrl: text("link_url"),
    linkText: text("link_text"),
    position: bannerPosition().notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    startsAt: timestamp("starts_at", { mode: "string" }),
    endsAt: timestamp("ends_at", { mode: "string" }),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("banner_displayOrder_idx").using(
      "btree",
      table.displayOrder.asc().nullsLast().op("int4_ops"),
    ),
    index("banner_endsAt_idx").using(
      "btree",
      table.endsAt.asc().nullsLast().op("timestamp_ops"),
    ),
    index("banner_isActive_idx").using(
      "btree",
      table.isActive.asc().nullsLast().op("bool_ops"),
    ),
    index("banner_position_idx").using(
      "btree",
      table.position.asc().nullsLast().op("enum_ops"),
    ),
    index("banner_startsAt_idx").using(
      "btree",
      table.startsAt.asc().nullsLast().op("timestamp_ops"),
    ),
  ],
);

export const featuredProduct = pgTable(
  "featured_product",
  {
    id: text().primaryKey().notNull(),
    productId: text("product_id").notNull(),
    sectionType: sectionType("section_type").notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    discountPercentage: integer("discount_percentage"),
    dealEndsAt: timestamp("deal_ends_at", { mode: "string" }),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("featured_product_dealEndsAt_idx").using(
      "btree",
      table.dealEndsAt.asc().nullsLast().op("timestamp_ops"),
    ),
    index("featured_product_displayOrder_idx").using(
      "btree",
      table.displayOrder.asc().nullsLast().op("int4_ops"),
    ),
    index("featured_product_isActive_idx").using(
      "btree",
      table.isActive.asc().nullsLast().op("bool_ops"),
    ),
    index("featured_product_productId_idx").using(
      "btree",
      table.productId.asc().nullsLast().op("text_ops"),
    ),
    index("featured_product_sectionType_idx").using(
      "btree",
      table.sectionType.asc().nullsLast().op("enum_ops"),
    ),
    foreignKey({
      columns: [table.productId],
      foreignColumns: [product.id],
      name: "featured_product_product_id_product_id_fk",
    }).onDelete("cascade"),
  ],
);
