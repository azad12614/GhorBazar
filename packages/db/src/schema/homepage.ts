import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { product } from "./products";
import { user } from "./auth";

// Banner position enum
export const bannerPositionEnum = pgEnum("banner_position", [
  "hero",
  "side_top",
  "side_bottom",
]);

// Featured product section type enum
export const sectionTypeEnum = pgEnum("section_type", [
  "featured",
  "popular",
  "deal",
]);

// Banner table for homepage promotional banners
export const banner = pgTable(
  "banner",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    imageUrl: text("image_url").notNull(), // Supabase Storage URL
    linkUrl: text("link_url"),
    linkText: text("link_text"),
    position: bannerPositionEnum("position").notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    startsAt: timestamp("starts_at"),
    endsAt: timestamp("ends_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("banner_position_idx").on(table.position),
    index("banner_isActive_idx").on(table.isActive),
    index("banner_displayOrder_idx").on(table.displayOrder),
    index("banner_startsAt_idx").on(table.startsAt),
    index("banner_endsAt_idx").on(table.endsAt),
  ],
).enableRLS();

// Featured products configuration table
export const featuredProduct = pgTable(
  "featured_product",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    sectionType: sectionTypeEnum("section_type").notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    discountPercentage: integer("discount_percentage"),
    dealEndsAt: timestamp("deal_ends_at"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("featured_product_productId_idx").on(table.productId),
    index("featured_product_sectionType_idx").on(table.sectionType),
    index("featured_product_isActive_idx").on(table.isActive),
    index("featured_product_displayOrder_idx").on(table.displayOrder),
    index("featured_product_dealEndsAt_idx").on(table.dealEndsAt),
  ],
).enableRLS();

// Relations
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
export const bannerRelations = relations(banner, ({ one }: any) => ({
  creator: one(user, {
    fields: [banner.id],
    references: [user.id],
  }),
}));

export const featuredProductRelations = relations(
  featuredProduct,
  ({ one }: any) => ({
    product: one(product, {
      fields: [featuredProduct.productId],
      references: [product.id],
    }),
  }),
);
/* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
