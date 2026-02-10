import { z } from "zod";
import { protectedProcedure } from "../index";
import {
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
  getCartWithTotals,
  mergeGuestCart,
} from "@GhorBazar/db";
import { ORPCError } from "@orpc/server";

export const cartRouter = {
  // Get cart with totals and availability info
  getCart: protectedProcedure.handler(async ({ context }) => {
    try {
      const userId = context.session.user.id;
      const cartData = await getCartWithTotals(userId);
      return cartData;
    } catch (error) {
      console.error("Error fetching cart:", error);
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Failed to fetch cart",
      });
    }
  }),

  // Add item to cart
  addItem: protectedProcedure
    .input(
      z.object({
        productId: z.string().min(1, "Product ID is required"),
        quantity: z
          .number()
          .int()
          .min(1, "Quantity must be at least 1")
          .default(1),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const userId = context.session.user.id;
        await addToCart(userId, input.productId, input.quantity);

        // Return updated cart
        const cartData = await getCartWithTotals(userId);
        return {
          success: true,
          message: "Item added to cart",
          cart: cartData,
        };
      } catch (error) {
        console.error("Error adding to cart:", error);

        if (error instanceof Error) {
          // Handle specific error cases with user-friendly messages
          if (error.message.includes("not found")) {
            throw new ORPCError("NOT_FOUND", {
              message: "Product not found",
            });
          }

          if (error.message.includes("not available")) {
            throw new ORPCError("BAD_REQUEST", {
              message: "This product is currently not available",
            });
          }

          if (
            error.message.includes("Only") &&
            error.message.includes("units available")
          ) {
            // Stock limitation error - pass through the specific message
            throw new ORPCError("BAD_REQUEST", {
              message: error.message,
            });
          }

          if (
            error.message.includes("available") ||
            error.message.includes("stock")
          ) {
            throw new ORPCError("BAD_REQUEST", {
              message: error.message,
            });
          }
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to add item to cart",
        });
      }
    }),

  // Update cart item quantity
  updateQuantity: protectedProcedure
    .input(
      z.object({
        cartItemId: z.string().min(1, "Cart item ID is required"),
        quantity: z.number().int().min(1, "Quantity must be at least 1"),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const userId = context.session.user.id;
        await updateCartItemQuantity(userId, input.cartItemId, input.quantity);

        // Return updated cart
        const cartData = await getCartWithTotals(userId);
        return {
          success: true,
          message: "Quantity updated",
          cart: cartData,
        };
      } catch (error) {
        console.error("Error updating quantity:", error);

        if (error instanceof Error) {
          if (error.message.includes("not found")) {
            throw new ORPCError("NOT_FOUND", {
              message: error.message,
            });
          }

          if (error.message.includes("Unauthorized")) {
            throw new ORPCError("FORBIDDEN", {
              message: "You can only update your own cart items",
            });
          }

          if (error.message.includes("available")) {
            throw new ORPCError("BAD_REQUEST", {
              message: error.message,
            });
          }
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to update quantity",
        });
      }
    }),

  // Remove item from cart
  removeItem: protectedProcedure
    .input(
      z.object({
        cartItemId: z.string().min(1, "Cart item ID is required"),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const userId = context.session.user.id;
        await removeFromCart(userId, input.cartItemId);

        // Return updated cart
        const cartData = await getCartWithTotals(userId);
        return {
          success: true,
          message: "Item removed from cart",
          cart: cartData,
        };
      } catch (error) {
        console.error("Error removing from cart:", error);

        if (error instanceof Error) {
          if (error.message.includes("not found")) {
            throw new ORPCError("NOT_FOUND", {
              message: error.message,
            });
          }

          if (error.message.includes("Unauthorized")) {
            throw new ORPCError("FORBIDDEN", {
              message: "You can only remove your own cart items",
            });
          }
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to remove item",
        });
      }
    }),

  // Clear entire cart
  clearCart: protectedProcedure.handler(async ({ context }) => {
    try {
      const userId = context.session.user.id;
      await clearCart(userId);

      return {
        success: true,
        message: "Cart cleared",
      };
    } catch (error) {
      console.error("Error clearing cart:", error);
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Failed to clear cart",
      });
    }
  }),

  // Merge guest cart on login
  mergeGuestCart: protectedProcedure
    .input(
      z.object({
        guestCartItems: z.array(
          z.object({
            productId: z.string(),
            quantity: z.number().int().min(1),
          }),
        ),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const userId = context.session.user.id;
        await mergeGuestCart(userId, input.guestCartItems);

        // Return updated cart
        const cartData = await getCartWithTotals(userId);
        return {
          success: true,
          message: "Cart merged successfully",
          cart: cartData,
        };
      } catch (error) {
        console.error("Error merging guest cart:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to merge cart",
        });
      }
    }),
};
