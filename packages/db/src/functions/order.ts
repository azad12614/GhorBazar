import { eq, and, desc, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../index";
import {
  order,
  orderItem,
  orderTracking,
  type orderStatusEnum,
} from "../schema/order";
import { product } from "../schema/products";
import { payment } from "../schema/payment";
import { cart, cartItem } from "../schema/cart";
import { buyerAddress } from "../schema/auth";
import { isVendorSuspended } from "./vendor";
import type { OrderStatus } from "../status";

/**
 * Generate unique order number
 */
async function generateOrderNumber(): Promise<string> {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  const result = await db.execute(
    sql`select nextval('order_number_seq')::int as value`,
  );
  const { value } = z.object({ value: z.number() }).parse(result.rows[0]);
  const orderSequence = String(value).padStart(5, "0");

  return `ORD-${year}${month}-${orderSequence}`;
}

/**
 * Create order from cart
 */
export async function createOrderFromCart(
  userId: string,
  deliveryAddressId: string,
  _paymentMethod:
    "cod" | "bkash" | "nagad" | "rocket" | "card" | "bank_transfer",
  notes?: string,
) {
  // Get user's cart with items
  const userCart = await db.query.cart.findFirst({
    where: eq(cart.userId, userId),
    with: {
      items: {
        with: {
          product: true,
        },
      },
    },
  });

  const items = userCart?.items;
  if (!items || items.length === 0) {
    throw new Error("Cart is empty");
  }

  // Get delivery address
  const deliveryAddress = await db.query.buyerAddress.findFirst({
    where: and(
      eq(buyerAddress.id, deliveryAddressId),
      eq(buyerAddress.userId, userId),
    ),
  });

  if (!deliveryAddress) {
    throw new Error("Delivery address not found");
  }

  // Validate all items and calculate totals
  let subtotal = 0;
  const orderItemsData: {
    productId: string;
    vendorId: string;
    productName: string;
    productSlug: string;
    thumbnailUrl: string | null;
    quantity: number;
    unitPrice: string;
    salePrice: string | null;
    subtotal: string;
  }[] = [];

  for (const item of items) {
    const prod = item.product;

    // Verify product is available
    if (prod.status !== "active" || (await isVendorSuspended(prod.vendorId))) {
      throw new Error(`Product ${prod.name} is no longer available`);
    }

    // Check stock (including reserved stock)
    const availableStock = prod.stockQuantity - (prod.reservedStock || 0);
    if (availableStock < item.quantity) {
      throw new Error(
        `Insufficient stock for ${prod.name}. Only ${availableStock} available.`,
      );
    }

    const effectivePrice = Number.parseFloat(prod.salePrice || prod.price);
    const itemSubtotal = effectivePrice * item.quantity;
    subtotal += itemSubtotal;

    orderItemsData.push({
      productId: prod.id,
      vendorId: prod.vendorId,
      productName: prod.name,
      productSlug: prod.slug,
      thumbnailUrl: prod.thumbnailUrl,
      quantity: item.quantity,
      unitPrice: prod.price,
      salePrice: prod.salePrice,
      subtotal: itemSubtotal.toFixed(2),
    });
  }

  // Calculate order totals (simplified - you can add complex logic later)
  const deliveryFee = subtotal >= 5000 ? 0 : 100; // Free delivery over 5000 BDT
  const tax = 0; // No tax for now
  const discount = 0; // No discount for now
  const total = subtotal + deliveryFee + tax - discount;

  // Generate order number
  const orderNumber = await generateOrderNumber();

  // Start transaction
  return await db.transaction(async (tx) => {
    // Create order
    const newOrder = await tx
      .insert(order)
      .values({
        id: crypto.randomUUID(),
        orderNumber,
        userId,
        status: "pending", // All orders start at pending, regardless of payment method
        subtotal: subtotal.toFixed(2),
        deliveryFee: deliveryFee.toFixed(2),
        tax: tax.toFixed(2),
        discount: discount.toFixed(2),
        total: total.toFixed(2),
        deliveryFullName: deliveryAddress.fullName,
        deliveryPhoneNumber: deliveryAddress.phoneNumber,
        deliveryAddressLine1: deliveryAddress.addressLine1,
        deliveryAddressLine2: deliveryAddress.addressLine2,
        deliveryCity: deliveryAddress.city,
        deliveryDistrict: deliveryAddress.district,
        deliveryPostalCode: deliveryAddress.postalCode,
        notes,
      })
      .returning();

    const orderId = newOrder[0]!.id;

    // Create order items and handle stock
    for (const itemData of orderItemsData) {
      await tx.insert(orderItem).values({
        id: crypto.randomUUID(),
        orderId,
        ...itemData,
        status: "pending",
        stockReservedAt: new Date(),
      });

      // Deduct stock immediately for ALL payment methods
      // Check and deduct in one statement, so two orders cannot take the same stock.
      const deducted = await tx
        .update(product)
        .set({
          stockQuantity: sql`${product.stockQuantity} - ${itemData.quantity}`,
        })
        .where(
          and(
            eq(product.id, itemData.productId),
            sql`${product.stockQuantity} - coalesce(${product.reservedStock}, 0) >= ${itemData.quantity}`,
          ),
        )
        .returning({ id: product.id });

      if (deducted.length === 0) {
        throw new Error(`Out of stock: ${itemData.productName}`);
      }
    }

    // Create initial tracking entry
    await tx.insert(orderTracking).values({
      id: crypto.randomUUID(),
      orderId,
      status: newOrder[0]!.status,
      notes: "Order placed",
    });

    // Clear cart
    if (userCart) {
      await tx.delete(cartItem).where(eq(cartItem.cartId, userCart.id));
    }

    return newOrder[0];
  });
}

/**
 * Get user's orders with pagination
 */
export async function getUserOrders(
  userId: string,
  page = 1,
  limit = 10,
  status?: OrderStatus,
) {
  const offset = (page - 1) * limit;

  const whereClause = status
    ? and(eq(order.userId, userId), eq(order.status, status))
    : eq(order.userId, userId);

  const orders = await db.query.order.findMany({
    where: whereClause,
    with: {
      items: {
        with: {
          product: {
            columns: {
              id: true,
              name: true,
              thumbnailUrl: true,
            },
          },
        },
      },
    },
    orderBy: [desc(order.createdAt)],
    limit,
    offset,
  });

  const totalCount = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(order)
    .where(whereClause);

  return {
    orders,
    pagination: {
      totalCount: totalCount[0]?.count || 0,
      totalPages: Math.ceil((totalCount[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

/**
 * Get vendor's orders
 */
export async function getVendorOrders(
  vendorId: string,
  page = 1,
  limit = 10,
  status?: OrderStatus,
) {
  const offset = (page - 1) * limit;

  // Get order items for this vendor
  const conditions = [eq(orderItem.vendorId, vendorId)];

  if (status) {
    conditions.push(eq(order.status, status));
  }

  const items = await db
    .select({
      orderId: order.id,
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      orderCreatedAt: order.createdAt,
      orderTotal: order.total,
      itemId: orderItem.id,
      productName: orderItem.productName,
      quantity: orderItem.quantity,
      subtotal: orderItem.subtotal,
      itemStatus: orderItem.status,
    })
    .from(orderItem)
    .innerJoin(order, eq(orderItem.orderId, order.id))
    .where(and(...conditions))
    .orderBy(desc(order.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    items,
    pagination: {
      currentPage: page,
      pageSize: limit,
    },
  };
}

/**
 * Get order by ID with full details
 */
export async function getOrderById(orderId: string, userId?: string) {
  const orderData = await db.query.order.findFirst({
    where: eq(order.id, orderId),
    with: {
      items: {
        with: {
          product: true,
          vendor: {
            columns: {
              id: true,
              name: true,
            },
            with: {
              vendorProfile: {
                columns: {
                  businessName: true,
                  contactPhone: true,
                },
              },
            },
          },
        },
      },
      tracking: {
        orderBy: [desc(orderTracking.createdAt)],
      },
      payment: true,
    },
  });

  if (!orderData) {
    throw new Error("Order not found");
  }

  // Verify user owns this order if userId provided
  if (userId && orderData.userId !== userId) {
    throw new Error("Unauthorized");
  }

  return orderData;
}

/**
 * Update order status
 */
export async function updateOrderStatus(
  orderId: string,
  newStatus: (typeof orderStatusEnum.enumValues)[number],
  notes?: string,
  updatedBy?: string,
) {
  await db.transaction(async (tx) => {
    // Update order
    await tx
      .update(order)
      .set({
        status: newStatus,
        ...(newStatus === "delivered" && { deliveredAt: new Date() }),
        ...(newStatus === "cancelled" && { cancelledAt: new Date() }),
        updatedAt: new Date(),
      })
      .where(eq(order.id, orderId));

    // Add tracking entry
    await tx.insert(orderTracking).values({
      id: crypto.randomUUID(),
      orderId,
      status: newStatus,
      notes,
      updatedBy,
    });

    // COD Payment Flow: When moving from out_for_delivery → payment_pending
    // COD payment marked as pending when delivery starts
    if (newStatus === "payment_pending") {
      const paymentRecord = await tx.query.payment.findFirst({
        where: eq(payment.orderId, orderId),
      });

      if (paymentRecord?.paymentMethod === "cod") {
        await tx
          .update(payment)
          .set({
            status: "pending",
          })
          .where(eq(payment.id, paymentRecord.id));
      }
    }

    // COD Payment Confirmation: When moving to payment_confirmed after cash collection
    if (newStatus === "payment_confirmed") {
      const paymentRecord = await tx.query.payment.findFirst({
        where: eq(payment.orderId, orderId),
      });

      if (
        paymentRecord?.paymentMethod === "cod" &&
        paymentRecord?.status === "pending"
      ) {
        await tx
          .update(payment)
          .set({
            status: "completed",
            verifiedAt: new Date(),
            verifiedBy: updatedBy || null,
          })
          .where(eq(payment.id, paymentRecord.id));
      }
    }

    // If cancelled / failed / refunded, restore stock
    if (
      newStatus === "cancelled" ||
      newStatus === "failed" ||
      newStatus === "refunded"
    ) {
      const items = await tx.query.orderItem.findMany({
        where: eq(orderItem.orderId, orderId),
      });

      for (const item of items) {
        if (!item.stockReleasedAt) {
          // Restore stock that was deducted at order creation
          await tx
            .update(product)
            .set({
              stockQuantity: sql`${product.stockQuantity} + ${item.quantity}`,
            })
            .where(eq(product.id, item.productId));
        }

        await tx
          .update(orderItem)
          .set({
            stockReleasedAt: new Date(),
            status: "cancelled",
          })
          .where(eq(orderItem.id, item.id));
      }
    }

    // If delivered, mark items as confirmed (stock already deducted at order creation)
    if (newStatus === "delivered") {
      const items = await tx.query.orderItem.findMany({
        where: eq(orderItem.orderId, orderId),
      });

      for (const item of items) {
        await tx
          .update(orderItem)
          .set({
            stockReleasedAt: new Date(),
            status: "confirmed",
          })
          .where(eq(orderItem.id, item.id));
      }
    }
  });
}

/**
 * Cancel order
 */
export async function cancelOrder(
  orderId: string,
  userId: string,
  reason: string,
) {
  const orderData = await getOrderById(orderId, userId);

  // Buyer may cancel any time before the order enters in_transit
  const cancellableStatuses = [
    "pending",
    "payment_pending",
    "payment_confirmed",
    "processing",
    "ready_to_ship",
    "shipped",
  ];

  if (!cancellableStatuses.includes(orderData.status)) {
    throw new Error(`Cannot cancel order in ${orderData.status} status`);
  }

  await updateOrderStatus(
    orderId,
    "cancelled",
    `Cancelled by customer: ${reason}`,
    userId,
  );
}
