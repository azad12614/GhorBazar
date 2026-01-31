import { z } from "zod";
import { publicProcedure } from "../index";
import * as productFunctions from "@GhorBazar/db";

export const productRouter = {
  /**
   * Get product detail by slug
   */
  getProductDetail: publicProcedure
    .input(z.object({ slug: z.string() }))
    .handler(async ({ input }) => {
      const product = await productFunctions.getProductBySlug(input.slug);

      if (!product) {
        throw new Error("Product not found");
      }

      // Optionally increment view count (fire and forget)
      productFunctions
        .incrementViewCount(product.id)
        .catch((err) => console.error("Failed to increment view count:", err));

      return product;
    }),

  /**
   * Get related products
   */
  getRelatedProducts: publicProcedure
    .input(
      z.object({
        categoryId: z.string(),
        currentProductId: z.string(),
        limit: z.number().int().min(1).max(20).optional().default(6),
      }),
    )
    .handler(async ({ input }) => {
      const products = await productFunctions.getRelatedProducts(
        input.categoryId,
        input.currentProductId,
        input.limit,
      );
      return products;
    }),
};
