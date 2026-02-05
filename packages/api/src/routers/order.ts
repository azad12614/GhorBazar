import { z } from "zod";
import { protectedProcedure } from "../index";
import {
  createOrderFromCart,
  getOrderById,
  createPayment,
  getUserOrders,
} from "@GhorBazar/db";
import { ORPCError } from "@orpc/server";

// Checkout input schema
const checkoutSchema = z.object({
  deliveryAddressId: z.string().min(1, "Delivery address is required"),
  paymentMethod: z.enum([
    "cod",
    "bkash",
    "nagad",
    "rocket",
    "card",
    "bank_transfer",
  ]),
  notes: z.string().optional(),
  transactionId: z.string().optional(), // For manual payment verification (bKash/Nagad)
  payerPhone: z.string().optional(),
  payerEmail: z.string().optional(),
});

export const orderRouter = {
  /**
   * Create order from cart
   * Handles COD payment fully, creates pending payment for digital methods (Epic 4)
   */
  createOrder: protectedProcedure
    .input(checkoutSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        // 1. Create order from cart (handles stock validation, reservation, cart clearing)
        const order = await createOrderFromCart(
          userId,
          input.deliveryAddressId,
          input.paymentMethod,
          input.notes,
        );

        if (!order) {
          throw new Error("Failed to create order");
        }

        // 2. Create payment record
        await createPayment(
          order.id,
          userId,
          input.paymentMethod,
          input.payerPhone,
          input.payerEmail,
          input.transactionId, // Pass transaction ID for manual verification
        );

        // 3. Handle payment method routing
        if (input.paymentMethod === "cod") {
          // ✅ COD - Fully implemented
          // Payment status is 'pending' - will be marked completed on delivery
          return {
            success: true,
            orderId: order.id,
            orderNumber: order.orderNumber,
            paymentMethod: "cod",
            paymentStatus: "pending",
            message: "Order placed successfully. Pay on delivery.",
          };
        } else {
          // ⚠️ TODO: Epic 4 - Digital Payment Gateway Integration
          // For now: Create pending payment, return success
          // Epic 4 will:
          // 1. Initiate payment gateway (bKash, Nagad, etc.)
          // 2. Return paymentUrl for redirect
          // 3. Handle webhook callbacks for payment verification

          return {
            success: true,
            orderId: order.id,
            orderNumber: order.orderNumber,
            paymentMethod: input.paymentMethod,
            paymentStatus: "pending",
            requiresPaymentAction: true, // Epic 4: Will redirect to gateway
            message: "Order created. Payment gateway integration coming soon.",
          };
        }
      } catch (error) {
        console.error("Order creation error:", error);

        // Handle specific errors
        if (error instanceof Error) {
          if (error.message.includes("Cart is empty")) {
            throw new ORPCError("BAD_REQUEST", {
              message: "Your cart is empty. Please add items before checkout.",
            });
          }
          if (error.message.includes("Delivery address not found")) {
            throw new ORPCError("BAD_REQUEST", {
              message: "Selected delivery address not found.",
            });
          }
          if (error.message.includes("no longer available")) {
            throw new ORPCError("BAD_REQUEST", {
              message: error.message,
            });
          }
          if (error.message.includes("Out of stock")) {
            throw new ORPCError("BAD_REQUEST", {
              message: error.message,
            });
          }
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to create order. Please try again.",
        });
      }
    }),

  /**
   * Get order by ID
   * Used for order confirmation page and order details
   */
  getOrderById: protectedProcedure
    .input(z.object({ orderId: z.string().min(1) }))
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        const order = await getOrderById(input.orderId);

        if (!order) {
          throw new ORPCError("NOT_FOUND", {
            message: "Order not found",
          });
        }

        // Verify ownership
        if (order.userId !== userId) {
          throw new ORPCError("FORBIDDEN", {
            message: "You don't have permission to view this order",
          });
        }

        return order;
      } catch (error) {
        if (error instanceof ORPCError) {
          throw error;
        }

        console.error("Error fetching order:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to fetch order details",
        });
      }
    }),
  /**
   * Get user's orders with pagination and optional status filter
   */
  getOrders: protectedProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(1),
        limit: z.number().int().min(1).max(50).default(10),
        status: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      try {
        return await getUserOrders(
          userId,
          input.page,
          input.limit,
          input.status,
        );
      } catch (error) {
        console.error("Error fetching orders:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to fetch orders",
        });
      }
    }),
};
