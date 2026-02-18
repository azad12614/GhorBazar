import { z } from "zod";
import { publicProcedure } from "../index";
import {
  getActiveBanners,
  getFeaturedProducts,
  getActiveCategories,
  getNewArrivals,
  getTodaysDeals,
  getAllProducts,
  getTrendingProducts,
  getAllTimeBestsellers,
  type BannerPosition,
  type SectionType,
} from "@GhorBazar/db/functions/homepage";

// Input schemas
const getBannersInput = z.object({
  position: z.enum(["hero", "side_top", "side_bottom"]).optional(),
});

const getCategoriesInput = z.object({
  limit: z.number().min(1).max(100).optional().default(20),
});

const getFeaturedProductsInput = z.object({
  type: z.enum(["featured", "popular", "deal"]),
  limit: z.number().min(1).max(100).optional().default(20),
});

const getNewArrivalsInput = z.object({
  limit: z.number().min(1).max(100).optional().default(20),
});

const getAllProductsInput = z.object({
  page: z.number().min(1).optional().default(1),
  limit: z.number().min(1).max(100).optional().default(20),
  categoryId: z.string().optional(),
  subcategoryId: z.string().optional(),
  brand: z.string().optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  rating: z.number().min(1).max(5).optional(),
  inStock: z.boolean().optional(),
  onSale: z.boolean().optional(),
  sortBy: z.enum(["price", "createdAt", "popularity", "rating"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  search: z.string().optional(),
});

export const homepageRouter = {
  /**
   * Get banners by position
   */
  getBanners: publicProcedure
    .input(getBannersInput)
    .handler(async ({ input }) => {
      const banners = await getActiveBanners(
        input.position as BannerPosition | undefined,
      );
      return banners;
    }),

  /**
   * Get active categories with subcategories
   */
  getCategories: publicProcedure
    .input(getCategoriesInput)
    .handler(async ({ input }) => {
      const categories = await getActiveCategories(input.limit);
      return categories;
    }),

  /**
   * Get featured products by type
   */
  getFeaturedProducts: publicProcedure
    .input(getFeaturedProductsInput)
    .handler(async ({ input }) => {
      const products = await getFeaturedProducts(
        input.type as SectionType,
        input.limit,
      );
      return products;
    }),

  /**
   * Get new arrivals
   */
  getNewArrivals: publicProcedure
    .input(getNewArrivalsInput)
    .handler(async ({ input }) => {
      const products = await getNewArrivals(input.limit);
      return products;
    }),

  /**
   * Get today's deals
   */
  getTodaysDeals: publicProcedure.handler(async () => {
    const result = await getTodaysDeals();
    return result;
  }),

  /**
   * Trending products (last 30 days activity)
   */
  getTrendingProducts: publicProcedure
    .input(
      z.object({ limit: z.number().min(1).max(20).optional().default(10) }),
    )
    .handler(async ({ input }) => {
      return await getTrendingProducts(input.limit);
    }),

  /**
   * All-time bestsellers (total orders + rating)
   */
  getAllTimeBestsellers: publicProcedure
    .input(
      z.object({ limit: z.number().min(1).max(20).optional().default(10) }),
    )
    .handler(async ({ input }) => {
      return await getAllTimeBestsellers(input.limit);
    }),

  /**
   * Get all products with pagination and filtering
   */
  getAllProducts: publicProcedure
    .input(getAllProductsInput)
    .handler(async ({ input }) => {
      const { page, limit, ...filters } = input;
      const result = await getAllProducts({ page, limit }, filters);
      return result;
    }),
};
