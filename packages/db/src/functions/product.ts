import { db } from "..";
import {
  product,
  category,
  subcategory,
  productImage,
} from "../schema/products";
import { user, vendorProfile } from "../schema/auth";
import { order, orderItem } from "../schema/order";
import { eq, and, ne, desc, sql, asc, gte } from "drizzle-orm";

/**
 * Get product by slug with all relations
 */
export async function getProductBySlug(slug: string) {
  const result = await db
    .select({
      // Product fields
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      specifications: product.specifications,
      brand: product.brand,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      unitType: product.unitType,
      minimumOrderQuantity: product.minimumOrderQuantity,
      status: product.status,
      viewCount: product.viewCount,
      rating: product.rating,
      reviewCount: product.reviewCount,
      thumbnailUrl: product.thumbnailUrl,
      createdAt: product.createdAt,

      // Category info for breadcrumb
      categoryId: category.id,
      categoryName: category.name,
      categorySlug: category.slug,

      // Subcategory info
      subcategoryId: subcategory.id,
      subcategoryName: subcategory.name,
      subcategorySlug: subcategory.slug,

      // Vendor info
      vendorId: user.id,
      vendorName: user.name,
      businessName: vendorProfile.businessName,
      verificationStatus: vendorProfile.verificationStatus,
      vendorContactPhone: vendorProfile.contactPhone,
    })
    .from(product)
    .innerJoin(category, eq(product.categoryId, category.id))
    .leftJoin(subcategory, eq(product.subcategoryId, subcategory.id))
    .innerJoin(user, eq(product.vendorId, user.id))
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(
      and(
        eq(product.slug, slug),
        eq(product.status, "active"),
        ne(vendorProfile.verificationStatus, "suspended"),
      ),
    )
    .limit(1);

  const productData = result[0];
  if (!productData) return null;

  // Fetch product images
  const images = await db
    .select({
      id: productImage.id,
      url: productImage.url,
      altText: productImage.altText,
      displayOrder: productImage.displayOrder,
    })
    .from(productImage)
    .where(eq(productImage.productId, productData.id))
    .orderBy(asc(productImage.displayOrder));

  return {
    ...productData,
    images,
  };
}

/**
 * Get related products from the same category
 */
export async function getRelatedProducts(
  categoryId: string,
  currentProductId: string,
  limit = 6,
) {
  return await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      brand: product.brand,
      vendorId: product.vendorId,
    })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(
      and(
        eq(product.categoryId, categoryId),
        ne(product.id, currentProductId),
        eq(product.status, "active"),
        ne(vendorProfile.verificationStatus, "suspended"),
      ),
    )
    .orderBy(desc(product.viewCount), desc(product.createdAt))
    .limit(limit);
}

/**
 * Increment product view count
 */
export async function incrementViewCount(productId: string) {
  await db
    .update(product)
    .set({
      viewCount: sql`${product.viewCount} + 1`,
    })
    .where(eq(product.id, productId));
}

// =====================================
// VENDOR PRODUCT MANAGEMENT FUNCTIONS
// =====================================

/**
 * Generate a URL-friendly slug from product name
 */
function generateSlug(name: string, vendorId: string): string {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
  // Add vendor ID prefix and timestamp for uniqueness
  const timestamp = Date.now().toString(36);
  return `${baseSlug}-${vendorId.slice(0, 6)}-${timestamp}`;
}

/**
 * Create a new product for a vendor
 */
export interface CreateProductInput {
  vendorId: string;
  name: string;
  categoryId: string;
  subcategoryId?: string;
  description?: string;
  specifications?: string;
  brand?: string;
  price: number;
  salePrice?: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  unitType?:
    | "piece"
    | "bag"
    | "kg"
    | "gram"
    | "ton"
    | "sqft"
    | "cft"
    | "meter"
    | "liter"
    | "gallon";
  minimumOrderQuantity?: number;
  status?: "draft" | "active" | "inactive";
  thumbnailUrl?: string;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
}

export async function createProduct(input: CreateProductInput) {
  const productId = crypto.randomUUID();
  const slug = generateSlug(input.name, input.vendorId);

  const [newProduct] = await db
    .insert(product)
    .values({
      id: productId,
      vendorId: input.vendorId,
      name: input.name,
      slug,
      categoryId: input.categoryId,
      subcategoryId: input.subcategoryId,
      description: input.description,
      specifications: input.specifications,
      brand: input.brand,
      price: input.price.toString(),
      salePrice: input.salePrice?.toString(),
      stockQuantity: input.stockQuantity,
      lowStockThreshold: input.lowStockThreshold ?? 5,
      unitType: input.unitType ?? "piece",
      minimumOrderQuantity: input.minimumOrderQuantity ?? 1,
      status: input.status ?? "draft",
      thumbnailUrl: input.thumbnailUrl,
      weight: input.weight?.toString(),
      length: input.length?.toString(),
      width: input.width?.toString(),
      height: input.height?.toString(),
    })
    .returning();

  return newProduct;
}

/**
 * Add images to a product
 */
export interface AddProductImageInput {
  productId: string;
  url: string;
  altText?: string;
  displayOrder?: number;
}

export async function addProductImage(input: AddProductImageInput) {
  const imageId = crypto.randomUUID();

  const [newImage] = await db
    .insert(productImage)
    .values({
      id: imageId,
      productId: input.productId,
      url: input.url,
      altText: input.altText,
      displayOrder: input.displayOrder ?? 0,
    })
    .returning();

  return newImage;
}

/**
 * Add multiple images to a product
 */
export async function addProductImages(
  productId: string,
  images: { url: string; altText?: string; displayOrder: number }[],
) {
  if (images.length === 0) return [];

  const values = images.map((img) => ({
    id: crypto.randomUUID(),
    productId,
    url: img.url,
    altText: img.altText,
    displayOrder: img.displayOrder,
  }));

  const newImages = await db.insert(productImage).values(values).returning();
  return newImages;
}

/**
 * Get all products for a vendor with pagination
 */
export interface VendorProductsOptions {
  vendorId: string;
  page?: number;
  limit?: number;
  status?: "draft" | "active" | "inactive" | "out_of_stock";
}

export async function getVendorProducts(options: VendorProductsOptions) {
  const { vendorId, page = 1, limit = 20, status } = options;
  const offset = (page - 1) * limit;

  const conditions = [eq(product.vendorId, vendorId)];
  if (status) {
    conditions.push(eq(product.status, status));
  }

  const products = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      reservedStock: product.reservedStock,
      status: product.status,
      categoryName: category.name,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    })
    .from(product)
    .innerJoin(category, eq(product.categoryId, category.id))
    .where(and(...conditions))
    .orderBy(desc(product.createdAt))
    .limit(limit)
    .offset(offset);

  // Get total count
  const countResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(product)
    .where(and(...conditions));

  const total = countResult[0]?.count ?? 0;

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get a single product by ID for a vendor (includes draft products)
 */
export async function getVendorProductById(
  productId: string,
  vendorId: string,
) {
  const result = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      specifications: product.specifications,
      brand: product.brand,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
      unitType: product.unitType,
      minimumOrderQuantity: product.minimumOrderQuantity,
      status: product.status,
      thumbnailUrl: product.thumbnailUrl,
      weight: product.weight,
      length: product.length,
      width: product.width,
      height: product.height,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    })
    .from(product)
    .where(and(eq(product.id, productId), eq(product.vendorId, vendorId)))
    .limit(1);

  const productData = result[0];
  if (!productData) return null;

  // Fetch images
  const images = await db
    .select({
      id: productImage.id,
      url: productImage.url,
      altText: productImage.altText,
      displayOrder: productImage.displayOrder,
    })
    .from(productImage)
    .where(eq(productImage.productId, productId))
    .orderBy(asc(productImage.displayOrder));

  return { ...productData, images };
}

/**
 * Update a product
 */
export interface UpdateProductInput {
  name?: string;
  categoryId?: string;
  subcategoryId?: string | null;
  description?: string;
  specifications?: string;
  brand?: string;
  price?: number;
  salePrice?: number | null;
  stockQuantity?: number;
  lowStockThreshold?: number;
  unitType?:
    | "piece"
    | "bag"
    | "kg"
    | "gram"
    | "ton"
    | "sqft"
    | "cft"
    | "meter"
    | "liter"
    | "gallon";
  minimumOrderQuantity?: number;
  status?: "draft" | "active" | "inactive";
  thumbnailUrl?: string;
  weight?: number | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
}

export async function updateProduct(
  productId: string,
  vendorId: string,
  input: UpdateProductInput,
) {
  // Build the update object, only including provided fields
  const updateData: Record<string, unknown> = {};

  if (input.name !== undefined) updateData.name = input.name;
  if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;
  if (input.subcategoryId !== undefined)
    updateData.subcategoryId = input.subcategoryId;
  if (input.description !== undefined)
    updateData.description = input.description;
  if (input.specifications !== undefined)
    updateData.specifications = input.specifications;
  if (input.brand !== undefined) updateData.brand = input.brand;
  if (input.price !== undefined) updateData.price = input.price.toString();
  if (input.salePrice !== undefined) {
    updateData.salePrice = input.salePrice?.toString() ?? null;
  }
  if (input.stockQuantity !== undefined)
    updateData.stockQuantity = input.stockQuantity;
  if (input.lowStockThreshold !== undefined)
    updateData.lowStockThreshold = input.lowStockThreshold;
  if (input.unitType !== undefined) updateData.unitType = input.unitType;
  if (input.minimumOrderQuantity !== undefined)
    updateData.minimumOrderQuantity = input.minimumOrderQuantity;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.thumbnailUrl !== undefined)
    updateData.thumbnailUrl = input.thumbnailUrl;
  if (input.weight !== undefined)
    updateData.weight = input.weight?.toString() ?? null;
  if (input.length !== undefined)
    updateData.length = input.length?.toString() ?? null;
  if (input.width !== undefined)
    updateData.width = input.width?.toString() ?? null;
  if (input.height !== undefined)
    updateData.height = input.height?.toString() ?? null;

  if (Object.keys(updateData).length === 0) {
    throw new Error("No fields to update");
  }

  const [updated] = await db
    .update(product)
    .set(updateData)
    .where(and(eq(product.id, productId), eq(product.vendorId, vendorId)))
    .returning();

  return updated;
}

/**
 * Delete a product (and its images via cascade)
 */
export async function deleteProduct(productId: string, vendorId: string) {
  const [deleted] = await db
    .delete(product)
    .where(and(eq(product.id, productId), eq(product.vendorId, vendorId)))
    .returning();

  return deleted;
}

/**
 * Delete a product image
 */
export async function deleteProductImage(imageId: string, productId: string) {
  const [deleted] = await db
    .delete(productImage)
    .where(
      and(eq(productImage.id, imageId), eq(productImage.productId, productId)),
    )
    .returning();

  return deleted;
}

/**
 * Check if a product name is unique for a vendor
 */
export async function isProductNameUnique(
  vendorId: string,
  name: string,
  excludeProductId?: string,
) {
  const conditions = [
    eq(product.vendorId, vendorId),
    eq(sql`lower(${product.name})`, name.toLowerCase()),
  ];

  if (excludeProductId) {
    conditions.push(ne(product.id, excludeProductId));
  }

  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(product)
    .where(and(...conditions));

  return (result[0]?.count ?? 0) === 0;
}

/**
 * Get all categories with their subcategories (for product form dropdowns)
 */
export async function getCategoriesWithSubcategories() {
  const categories = await db
    .select({
      id: category.id,
      name: category.name,
      slug: category.slug,
    })
    .from(category)
    .where(eq(category.isActive, true))
    .orderBy(asc(category.displayOrder), asc(category.name));

  const categoriesWithSubs = await Promise.all(
    categories.map(async (cat: { id: string; name: string; slug: string }) => {
      const subs = await db
        .select({
          id: subcategory.id,
          name: subcategory.name,
          slug: subcategory.slug,
        })
        .from(subcategory)
        .where(
          and(
            eq(subcategory.categoryId, cat.id),
            eq(subcategory.isActive, true),
          ),
        )
        .orderBy(asc(subcategory.displayOrder), asc(subcategory.name));

      return { ...cat, subcategories: subs };
    }),
  );

  return categoriesWithSubs;
}

/**
 * Get vendor product count (for dashboard metrics)
 */
export async function getVendorProductCount(vendorId: string) {
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(product)
    .where(eq(product.vendorId, vendorId));

  return result[0]?.count ?? 0;
}

/**
 * Get vendor revenue for the current month (delivered orders only)
 */
export async function getVendorRevenue(vendorId: string) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const result = await db
    .select({
      total: sql<string>`coalesce(sum(cast(${orderItem.subtotal} as numeric)), 0)`,
      count: sql<number>`cast(count(distinct ${order.id}) as integer)`,
    })
    .from(orderItem)
    .innerJoin(order, eq(orderItem.orderId, order.id))
    .where(
      and(
        eq(orderItem.vendorId, vendorId),
        eq(order.status, "delivered"),
        gte(order.createdAt, monthStart),
      ),
    );

  return {
    monthlyRevenue: result[0]?.total || "0",
    deliveredOrderCount: result[0]?.count || 0,
  };
}
