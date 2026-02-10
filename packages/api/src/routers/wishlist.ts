import { ORPCError } from "@orpc/server";
import { z } from "zod";
import {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  getUserWishlist,
  isInWishlist,
  getWishlistCount,
} from "@GhorBazar/db";

import { protectedProcedure } from "../index";

export const wishlistRouter = {
  // Get user's wishlist
  getWishlist: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session?.user?.id;
    if (!userId) {
      throw new ORPCError("UNAUTHORIZED");
    }

    try {
      const wishlistItems = await getUserWishlist(userId);
      return { wishlist: wishlistItems };
    } catch (error) {
      console.error("Get wishlist error:", error);
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Failed to get wishlist",
      });
    }
  }),

  // Get wishlist count
  getWishlistCount: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session?.user?.id;
    if (!userId) {
      throw new ORPCError("UNAUTHORIZED");
    }

    try {
      const count = await getWishlistCount(userId);
      return { count };
    } catch (error) {
      console.error("Get wishlist count error:", error);
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Failed to get wishlist count",
      });
    }
  }),

  // Check if product is in wishlist
  isInWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .handler(async ({ input, context }) => {
      const userId = context.session?.user?.id;
      if (!userId) {
        throw new ORPCError("UNAUTHORIZED");
      }

      try {
        const inWishlist = await isInWishlist(userId, input.productId);
        return { inWishlist };
      } catch (error) {
        console.error("Check wishlist error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to check wishlist",
        });
      }
    }),

  // Add product to wishlist
  addToWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .handler(async ({ input, context }) => {
      const userId = context.session?.user?.id;
      if (!userId) {
        throw new ORPCError("UNAUTHORIZED");
      }

      try {
        const item = await addToWishlist(userId, input.productId);
        return { success: true, item };
      } catch (error) {
        console.error("Add to wishlist error:", error);
        if (error instanceof Error && error.message === "Product not found") {
          throw new ORPCError("NOT_FOUND", { message: error.message });
        }
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to add to wishlist",
        });
      }
    }),

  // Remove product from wishlist
  removeFromWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .handler(async ({ input, context }) => {
      const userId = context.session?.user?.id;
      if (!userId) {
        throw new ORPCError("UNAUTHORIZED");
      }

      try {
        await removeFromWishlist(userId, input.productId);
        return { success: true };
      } catch (error) {
        console.error("Remove from wishlist error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to remove from wishlist",
        });
      }
    }),

  // Toggle wishlist (add if not present, remove if present)
  toggleWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .handler(async ({ input, context }) => {
      const userId = context.session?.user?.id;
      if (!userId) {
        throw new ORPCError("UNAUTHORIZED");
      }

      try {
        const result = await toggleWishlist(userId, input.productId);
        return result;
      } catch (error) {
        console.error("Toggle wishlist error:", error);
        if (error instanceof Error && error.message === "Product not found") {
          throw new ORPCError("NOT_FOUND", { message: error.message });
        }
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to toggle wishlist",
        });
      }
    }),
};
