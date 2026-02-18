import { db } from "..";
import { banner, featuredProduct } from "../schema/homepage";
import { product, category, subcategory } from "../schema/products";
import { vendorProfile } from "../schema/auth";
import { orderItem } from "../schema/order";
import {
  eq,
  and,
  desc,
  asc,
  sql,
  gte,
  lte,
  or,
  like,
  isNull,
  ne,
} from "drizzle-orm";

// Type definitions
export type BannerPosition = "hero" | "side_top" | "side_bottom";
export type SectionType = "featured" | "popular" | "deal";

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface FilterOptions {
  categoryId?: string;
  subcategoryId?: string;
  brand?: string;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  inStock?: boolean;
  onSale?: boolean;
  sortBy?: "price" | "createdAt" | "popularity" | "rating";
  sortOrder?: "asc" | "desc";
  search?: string;
}

/**
 * Get active banners by position
 */
export async function getActiveBanners(position?: BannerPosition) {
  const now = new Date();

  const conditions = [
    eq(banner.isActive, true),
    or(isNull(banner.startsAt), lte(banner.startsAt, now)),
    or(isNull(banner.endsAt), gte(banner.endsAt, now)),
  ];

  if (position) {
    conditions.push(eq(banner.position, position));
  }

  return await db
    .select()
    .from(banner)
    .where(and(...conditions))
    .orderBy(asc(banner.displayOrder), desc(banner.createdAt));
}

/**
 * Get featured products by section type
 */
export async function getFeaturedProducts(
  sectionType: SectionType,
  limit = 20,
) {
  const now = new Date();

  const conditions = [
    eq(featuredProduct.isActive, true),
    eq(featuredProduct.sectionType, sectionType),
    eq(product.status, "active"),
    ne(vendorProfile.verificationStatus, "suspended"),
  ];

  // For deals, check if deal is still active
  if (sectionType === "deal") {
    conditions.push(gte(featuredProduct.dealEndsAt, now));
  }

  return await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewCount: product.reviewCount,
      viewCount: product.viewCount,
      createdAt: product.createdAt,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
      discountPercentage: featuredProduct.discountPercentage,
      dealEndsAt: featuredProduct.dealEndsAt,
      displayOrder: featuredProduct.displayOrder,
    })
    .from(featuredProduct)
    .innerJoin(product, eq(featuredProduct.productId, product.id))
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(and(...conditions))
    .orderBy(asc(featuredProduct.displayOrder), desc(product.createdAt))
    .limit(limit);
}

/**
 * Get active categories
 */
export async function getActiveCategories(limit = 20) {
  const categories = await db
    .select({
      id: category.id,
      name: category.name,
      slug: category.slug,
      icon: category.icon,
      image: category.image,
      displayOrder: category.displayOrder,
    })
    .from(category)
    .where(eq(category.isActive, true))
    .orderBy(asc(category.displayOrder), asc(category.name))
    .limit(limit);

  // Get subcategories for each category
  const categoriesWithSubs = await Promise.all(
    categories.map(async (cat) => {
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
        .orderBy(asc(subcategory.displayOrder), asc(subcategory.name))
        .limit(10);

      return {
        ...cat,
        subcategories: subs,
      };
    }),
  );

  return categoriesWithSubs;
}

/**
 * Get new arrivals
 */
export async function getNewArrivals(limit = 20) {
  return await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewCount: product.reviewCount,
      viewCount: product.viewCount,
      createdAt: product.createdAt,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
    })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(
      and(
        eq(product.status, "active"),
        ne(vendorProfile.verificationStatus, "suspended"),
      ),
    )
    .orderBy(desc(product.createdAt))
    .limit(limit);
}

/**
 * Get today's deals
 */
export async function getTodaysDeals() {
  const now = new Date();

  const deals = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewCount: product.reviewCount,
      viewCount: product.viewCount,
      createdAt: product.createdAt,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
      discountPercentage: featuredProduct.discountPercentage,
      dealEndsAt: featuredProduct.dealEndsAt,
      displayOrder: featuredProduct.displayOrder,
    })
    .from(featuredProduct)
    .innerJoin(product, eq(featuredProduct.productId, product.id))
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(
      and(
        eq(featuredProduct.isActive, true),
        eq(featuredProduct.sectionType, "deal"),
        eq(product.status, "active"),
        ne(vendorProfile.verificationStatus, "suspended"),
        gte(featuredProduct.dealEndsAt, now),
      ),
    )
    .orderBy(asc(featuredProduct.displayOrder), desc(product.createdAt));

  // Find the earliest deal end time
  const endsAt = deals.reduce<Date | null>((earliest, deal) => {
    if (!deal.dealEndsAt) return earliest;
    if (!earliest || deal.dealEndsAt < earliest) {
      return deal.dealEndsAt;
    }
    return earliest;
  }, null);

  return {
    products: deals,
    endsAt,
  };
}

/**
 * Trending products — ranked by recent order volume (last 30 days) + view count
 */
export async function getTrendingProducts(limit = 10) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  return await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewCount: product.reviewCount,
      viewCount: product.viewCount,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
      recentOrders: sql<number>`cast(coalesce(sum(${orderItem.quantity}), 0) as integer)`,
    })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .leftJoin(
      orderItem,
      and(
        eq(orderItem.productId, product.id),
        gte(orderItem.createdAt, thirtyDaysAgo),
        sql`${orderItem.status} NOT IN ('cancelled', 'refunded')`,
      ),
    )
    .where(
      and(
        eq(product.status, "active"),
        sql`${vendorProfile.verificationStatus} != 'suspended'`,
      ),
    )
    .groupBy(product.id, vendorProfile.businessName, vendorProfile.userId)
    .orderBy(
      desc(
        sql`coalesce(sum(${orderItem.quantity}), 0) * 3 + ${product.viewCount}`,
      ),
    )
    .limit(limit);
}

/**
 * All-time bestsellers — ranked by total order volume + rating + review count
 */
export async function getAllTimeBestsellers(limit = 10) {
  return await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewCount: product.reviewCount,
      viewCount: product.viewCount,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
      totalOrders: sql<number>`cast(coalesce(sum(${orderItem.quantity}), 0) as integer)`,
    })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .leftJoin(
      orderItem,
      and(
        eq(orderItem.productId, product.id),
        sql`${orderItem.status} NOT IN ('cancelled', 'refunded')`,
      ),
    )
    .where(
      and(
        eq(product.status, "active"),
        sql`${vendorProfile.verificationStatus} != 'suspended'`,
      ),
    )
    .groupBy(product.id, vendorProfile.businessName, vendorProfile.userId)
    .orderBy(
      desc(
        sql`coalesce(sum(${orderItem.quantity}), 0) * 2 + coalesce(${product.reviewCount}, 0) + coalesce(cast(${product.rating} as numeric) * 10, 0)`,
      ),
    )
    .limit(limit);
}

/**
 * Get all products with pagination and filtering
 */
export async function getAllProducts(
  pagination: PaginationOptions,
  filters: FilterOptions = {},
) {
  const { page = 1, limit = 20 } = pagination;
  const offset = (page - 1) * limit;

  // Build conditions
  const conditions = [
    eq(product.status, "active"),
    ne(vendorProfile.verificationStatus, "suspended"),
  ];

  if (filters.categoryId) {
    conditions.push(eq(product.categoryId, filters.categoryId));
  }

  if (filters.subcategoryId) {
    conditions.push(eq(product.subcategoryId, filters.subcategoryId));
  }

  if (filters.brand) {
    conditions.push(eq(product.brand, filters.brand));
  }

  if (filters.priceMin !== undefined) {
    conditions.push(gte(product.price, filters.priceMin.toString()));
  }

  if (filters.priceMax !== undefined) {
    conditions.push(lte(product.price, filters.priceMax.toString()));
  }

  if (filters.inStock) {
    conditions.push(gte(product.stockQuantity, 1));
  }

  if (filters.onSale) {
    conditions.push(sql`${product.salePrice} IS NOT NULL`);
  }

  if (filters.rating !== undefined) {
    conditions.push(gte(product.rating, filters.rating.toString()));
  }

  if (filters.search) {
    const searchConditions = [
      like(product.name, `%${filters.search}%`),
      like(product.description, `%${filters.search}%`),
      like(product.brand, `%${filters.search}%`),
    ].filter((c): c is NonNullable<typeof c> => c !== undefined);

    if (searchConditions.length > 0) {
      conditions.push(or(...searchConditions)!);
    }
  }

  // Build sort order
  let orderByClause;
  const sortOrder = filters.sortOrder === "asc" ? asc : desc;

  switch (filters.sortBy) {
    case "price":
      orderByClause = sortOrder(product.price);
      break;
    case "popularity":
      orderByClause = sortOrder(product.viewCount);
      break;
    case "rating":
      orderByClause = sortOrder(product.rating);
      break;
    case "createdAt":
    default:
      orderByClause = sortOrder(product.createdAt);
      break;
  }

  // Get total count
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const countResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(whereClause);

  const totalCount = countResult[0]?.count || 0;
  const totalPages = Math.ceil(totalCount / limit);

  // Get products
  const products = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewCount: product.reviewCount,
      viewCount: product.viewCount,
      createdAt: product.createdAt,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
      brand: product.brand,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId,
    })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(whereClause)
    .orderBy(orderByClause)
    .limit(limit)
    .offset(offset);

  return {
    products,
    pagination: {
      totalCount,
      totalPages,
      currentPage: page,
      pageSize: limit,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}
