import { db } from "..";
import {
  product,
  category,
  subcategory,
  productImage,
} from "../schema/products";
import { user, vendorProfile } from "../schema/auth";
import { eq, and, ne, desc, sql, asc } from "drizzle-orm";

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
    .where(and(eq(product.slug, slug), eq(product.status, "active")))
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
    .where(
      and(
        eq(product.categoryId, categoryId),
        ne(product.id, currentProductId),
        eq(product.status, "active"),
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
