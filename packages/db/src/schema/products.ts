import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  decimal,
  integer,
  boolean,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// Product status enum
export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "active",
  "inactive",
  "out_of_stock",
]);

// Unit type enum for products
export const unitTypeEnum = pgEnum("unit_type", [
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

// Category table
export const category = pgTable(
  "category",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull().unique(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    icon: text("icon"), // Icon URL or identifier
    image: text("image"), // Category image URL
    displayOrder: integer("display_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("category_slug_idx").on(table.slug),
    index("category_isActive_idx").on(table.isActive),
  ],
).enableRLS();

// Subcategory table
export const subcategory = pgTable(
  "subcategory",
  {
    id: text("id").primaryKey(),
    categoryId: text("category_id")
      .notNull()
      .references(() => category.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    displayOrder: integer("display_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("subcategory_categoryId_idx").on(table.categoryId),
    index("subcategory_slug_idx").on(table.slug),
    index("subcategory_isActive_idx").on(table.isActive),
  ],
).enableRLS();

// Product table
export const product = pgTable(
  "product",
  {
    id: text("id").primaryKey(),
    vendorId: text("vendor_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    categoryId: text("category_id")
      .notNull()
      .references(() => category.id, { onDelete: "restrict" }),
    subcategoryId: text("subcategory_id").references(() => subcategory.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    specifications: text("specifications"), // Rich text or JSON for detailed specs
    brand: text("brand"),
    price: decimal("price", { precision: 12, scale: 2 }).notNull(),
    salePrice: decimal("sale_price", { precision: 12, scale: 2 }),
    stockQuantity: integer("stock_quantity").default(0).notNull(),
    reservedStock: integer("reserved_stock").default(0).notNull(), // Stock in carts/pending orders
    lowStockThreshold: integer("low_stock_threshold").default(5).notNull(), // Alert threshold
    unitType: unitTypeEnum("unit_type").default("piece").notNull(),
    minimumOrderQuantity: integer("minimum_order_quantity")
      .default(1)
      .notNull(),
    status: productStatusEnum("status").default("draft").notNull(),
    viewCount: integer("view_count").default(0).notNull(),
    rating: decimal("rating", { precision: 3, scale: 2 }).default(sql`0.00`),
    reviewCount: integer("review_count").default(0).notNull(),
    thumbnailUrl: text("thumbnail_url"), // Main product image
    // Shipping-related fields (optional)
    weight: decimal("weight", { precision: 10, scale: 2 }), // in kg
    length: decimal("length", { precision: 10, scale: 2 }), // in cm
    width: decimal("width", { precision: 10, scale: 2 }), // in cm
    height: decimal("height", { precision: 10, scale: 2 }), // in cm
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("product_vendorId_idx").on(table.vendorId),
    index("product_categoryId_idx").on(table.categoryId),
    index("product_subcategoryId_idx").on(table.subcategoryId),
    index("product_slug_idx").on(table.slug),
    index("product_status_idx").on(table.status),
    index("product_createdAt_idx").on(table.createdAt),
    index("product_stockQuantity_idx").on(table.stockQuantity),
    index("product_reservedStock_idx").on(table.reservedStock),
  ],
).enableRLS();

// Product images table (for multiple images per product)
export const productImage = pgTable(
  "product_image",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    altText: text("alt_text"),
    displayOrder: integer("display_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("product_image_productId_idx").on(table.productId),
    index("product_image_displayOrder_idx").on(table.displayOrder),
  ],
).enableRLS();

// Relations

export const categoryRelations = relations(category, ({ many }: any) => ({
  subcategories: many(subcategory),
  products: many(product),
}));

export const subcategoryRelations = relations(
  subcategory,
  ({ one, many }: any) => ({
    category: one(category, {
      fields: [subcategory.categoryId],
      references: [category.id],
    }),
    products: many(product),
  }),
);

export const productRelations = relations(product, ({ one, many }: any) => ({
  vendor: one(user, {
    fields: [product.vendorId],
    references: [user.id],
  }),
  category: one(category, {
    fields: [product.categoryId],
    references: [category.id],
  }),
  subcategory: one(subcategory, {
    fields: [product.subcategoryId],
    references: [subcategory.id],
  }),
  images: many(productImage),
}));

export const productImageRelations = relations(
  productImage,
  ({ one }: any) => ({
    product: one(product, {
      fields: [productImage.productId],
      references: [product.id],
    }),
  }),
);
