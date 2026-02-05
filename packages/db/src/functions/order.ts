import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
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

/**
 * Generate unique order number
 */
async function generateOrderNumber(): Promise<string> {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  // Get count of orders for this month
  const startOfMonth = new Date(year, date.getMonth(), 1);
  const endOfMonth = new Date(year, date.getMonth() + 1, 0, 23, 59, 59);

  const monthOrders = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(order)
    .where(
      and(gte(order.createdAt, startOfMonth), lte(order.createdAt, endOfMonth)),
    );

  const orderCount = (monthOrders[0]?.count || 0) + 1;
  const orderSequence = String(orderCount).padStart(5, "0");

  return `ORD-${year}${month}-${orderSequence}`;
}

/**
 * Create order from cart
 */
export async function createOrderFromCart(
  userId: string,
  deliveryAddressId: string,
  paymentMethod:
    | "cod"
    | "bkash"
    | "nagad"
    | "rocket"
    | "card"
    | "bank_transfer",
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

  if (!userCart?.items || userCart.items.length === 0) {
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

  for (const item of userCart.items) {
    const prod = item.product;

    // Verify product is available
    if (prod.status !== "active") {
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
        status: paymentMethod === "cod" ? "payment_pending" : "pending",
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

      // For COD: Deduct stock immediately (payment commitment made)
      // For digital payments: Only reserve stock (payment not confirmed yet)
      if (paymentMethod === "cod") {
        // Deduct from actual stock for COD
        await tx
          .update(product)
          .set({
            stockQuantity: sql`GREATEST(0, ${product.stockQuantity} - ${itemData.quantity})`,
          })
          .where(eq(product.id, itemData.productId));
      } else {
        // Reserve stock for digital payment orders
        await tx
          .update(product)
          .set({
            reservedStock: sql`${product.reservedStock} + ${itemData.quantity}`,
          })
          .where(eq(product.id, itemData.productId));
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
    await tx.delete(cartItem).where(eq(cartItem.cartId, userCart.id));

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
  status?: string,
) {
  const offset = (page - 1) * limit;

  const whereClause = status
    ? and(eq(order.userId, userId), eq(order.status, status as any))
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
  status?: string,
) {
  const offset = (page - 1) * limit;

  // Get order items for this vendor
  const conditions = [eq(orderItem.vendorId, vendorId)];

  if (status) {
    conditions.push(eq(order.status, status as any));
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

    // If cancelled / failed, restore stock correctly for both COD and digital
    if (newStatus === "cancelled" || newStatus === "failed") {
      const items = await tx.query.orderItem.findMany({
        where: eq(orderItem.orderId, orderId),
      });

      // COD deducted stockQuantity directly; digital only incremented reservedStock
      const paymentRow = await tx.query.payment.findFirst({
        where: eq(payment.orderId, orderId),
      });
      const isCOD = paymentRow?.paymentMethod === "cod";

      for (const item of items) {
        if (isCOD) {
          // Restore stock that was deducted at order creation
          await tx
            .update(product)
            .set({
              stockQuantity: sql`${product.stockQuantity} + ${item.quantity}`,
            })
            .where(eq(product.id, item.productId));
        } else if (item.stockReservedAt && !item.stockReleasedAt) {
          // Release reservation made for digital-payment orders
          await tx
            .update(product)
            .set({
              reservedStock: sql`GREATEST(0, ${product.reservedStock} - ${item.quantity})`,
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

    // If delivered, reduce actual stock and release reserved stock
    if (newStatus === "delivered") {
      const items = await tx.query.orderItem.findMany({
        where: eq(orderItem.orderId, orderId),
      });

      for (const item of items) {
        await tx
          .update(product)
          .set({
            stockQuantity: sql`GREATEST(0, ${product.stockQuantity} - ${item.quantity})`,
            reservedStock: sql`GREATEST(0, ${product.reservedStock} - ${item.quantity})`,
          })
          .where(eq(product.id, item.productId));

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
