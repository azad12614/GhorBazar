import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";

// User role enum
export const userRoleEnum = pgEnum("user_role", ["buyer", "vendor", "admin"]);

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    role: userRoleEnum("role").default("buyer").notNull(),
    termsAcceptedAt: timestamp("terms_accepted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  () => [],
).enableRLS();

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
).enableRLS();

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
).enableRLS();

// OTP type enum
export const otpTypeEnum = pgEnum("otp_type", [
  "email_verification",
  "password_reset",
]);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    type: otpTypeEnum("type"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
).enableRLS();

// Vendor profile table
export const vendorProfile = pgTable(
  "vendor_profile",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    businessName: text("business_name").notNull(),
    contactPhone: text("contact_phone").notNull(),
    contactAddress: text("contact_address"),
    verificationStatus: text("verification_status")
      .default("pending")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("vendor_profile_userId_idx").on(table.userId)],
).enableRLS();

// Buyer profile table
export const buyerProfile = pgTable(
  "buyer_profile",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    phoneNumber: text("phone_number"),
    dateOfBirth: timestamp("date_of_birth"),
    profilePicture: text("profile_picture"),
    lastLoginAt: timestamp("last_login_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("buyer_profile_userId_idx").on(table.userId)],
).enableRLS();

// Buyer address table
export const buyerAddress = pgTable(
  "buyer_address",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    fullName: text("full_name").notNull(),
    phoneNumber: text("phone_number").notNull(),
    addressLine1: text("address_line_1").notNull(),
    addressLine2: text("address_line_2"),
    city: text("city").notNull(),
    district: text("district").notNull(),
    postalCode: text("postal_code"),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("buyer_address_userId_idx").on(table.userId),
    index("buyer_address_isDefault_idx").on(table.isDefault),
  ],
).enableRLS();

// Relations using drizzle-orm's type system
// We need to use 'any' here as drizzle-orm's relations helper types are not fully compatible with TypeScript strict mode
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
export const userRelations = relations(user, ({ many, one }: any) => ({
  sessions: many(session),
  accounts: many(account),
  vendorProfile: one(vendorProfile, {
    fields: [user.id],
    references: [vendorProfile.userId],
  }),
  buyerProfile: one(buyerProfile, {
    fields: [user.id],
    references: [buyerProfile.userId],
  }),
  addresses: many(buyerAddress),
}));

export const sessionRelations = relations(session, ({ one }: any) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }: any) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const vendorProfileRelations = relations(
  vendorProfile,
  ({ one }: any) => ({
    user: one(user, {
      fields: [vendorProfile.userId],
      references: [user.id],
    }),
  }),
);

export const buyerProfileRelations = relations(
  buyerProfile,
  ({ one }: any) => ({
    user: one(user, {
      fields: [buyerProfile.userId],
      references: [user.id],
    }),
  }),
);

export const buyerAddressRelations = relations(
  buyerAddress,
  ({ one }: any) => ({
    user: one(user, {
      fields: [buyerAddress.userId],
      references: [user.id],
    }),
  }),
);
/* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
