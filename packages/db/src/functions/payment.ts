import { eq } from "drizzle-orm";
import { db } from "../index";
import {
  payment,
  type paymentStatusEnum,
  type paymentMethodEnum,
} from "../schema/payment";
import { order } from "../schema/order";
import { updateOrderStatus } from "./order";

/**
 * Create payment for order
 */
export async function createPayment(
  orderId: string,
  userId: string,
  paymentMethod: (typeof paymentMethodEnum.enumValues)[number],
  payerPhone?: string,
  payerEmail?: string,
  transactionId?: string,
) {
  // Get order
  const orderData = await db.query.order.findFirst({
    where: eq(order.id, orderId),
  });

  if (!orderData) {
    throw new Error("Order not found");
  }

  if (orderData.userId !== userId) {
    throw new Error("Unauthorized");
  }

  // Check if payment already exists
  const existingPayment = await db.query.payment.findFirst({
    where: eq(payment.orderId, orderId),
  });

  if (existingPayment) {
    throw new Error("Payment already exists for this order");
  }

  // Create payment
  const newPayment = await db
    .insert(payment)
    .values({
      id: crypto.randomUUID(),
      orderId,
      userId,
      paymentMethod,
      amount: orderData.total,
      status: paymentMethod === "cod" ? "pending" : "processing",
      payerPhone,
      payerEmail,
      transactionId, // Store transaction ID for manual payment verification
    })
    .returning();

  return newPayment[0];
}

/**
 * Update payment status
 */
export async function updatePaymentStatus(
  paymentId: string,
  newStatus: (typeof paymentStatusEnum.enumValues)[number],
  transactionId?: string,
  gatewayResponse?: any,
  failureReason?: string,
) {
  const updated = await db
    .update(payment)
    .set({
      status: newStatus,
      ...(transactionId && { transactionId }),
      ...(gatewayResponse && {
        gatewayResponse: JSON.stringify(gatewayResponse),
      }),
      ...(failureReason && { failureReason }),
      ...(newStatus === "completed" && { verifiedAt: new Date() }),
      ...(newStatus === "failed" && { failedAt: new Date() }),
      updatedAt: new Date(),
    })
    .where(eq(payment.id, paymentId))
    .returning();

  const paymentData = updated[0];

  if (!paymentData) {
    throw new Error("Payment not found");
  }

  // Update order status based on payment status
  if (newStatus === "completed") {
    await updateOrderStatus(
      paymentData.orderId,
      "payment_confirmed",
      "Payment verified and confirmed",
    );
  } else if (newStatus === "failed") {
    await updateOrderStatus(
      paymentData.orderId,
      "failed",
      `Payment failed: ${failureReason || "Unknown reason"}`,
    );
  }

  return paymentData;
}

/**
 * Process refund
 */
export async function processRefund(
  paymentId: string,
  refundAmount: number,
  refundReason: string,
  refundedBy: string,
  skipOrderUpdate = false,
) {
  const paymentData = await db.query.payment.findFirst({
    where: eq(payment.id, paymentId),
  });

  if (!paymentData) {
    throw new Error("Payment not found");
  }

  if (paymentData.status !== "completed") {
    throw new Error("Can only refund completed payments");
  }

  const currentRefunded = Number.parseFloat(paymentData.refundedAmount);
  const totalAmount = Number.parseFloat(paymentData.amount);
  const newRefundedAmount = currentRefunded + refundAmount;

  if (newRefundedAmount > totalAmount) {
    throw new Error("Refund amount exceeds payment amount");
  }

  const newStatus =
    newRefundedAmount >= totalAmount ? "refunded" : "partially_refunded";

  const updated = await db
    .update(payment)
    .set({
      status: newStatus,
      refundedAmount: newRefundedAmount.toFixed(2),
      refundReason,
      refundedAt: new Date(),
      refundedBy,
      updatedAt: new Date(),
    })
    .where(eq(payment.id, paymentId))
    .returning();

  // Update order status (skip when caller already set a terminal status, e.g. cancelled)
  if (!skipOrderUpdate && newStatus === "refunded") {
    await updateOrderStatus(
      paymentData.orderId,
      "refunded",
      `Full refund processed: ${refundReason}`,
      refundedBy,
    );
  }

  return updated[0];
}

/**
 * Verify COD payment (for admin)
 */
export async function verifyCODPayment(paymentId: string, verifiedBy: string) {
  const paymentData = await db.query.payment.findFirst({
    where: eq(payment.id, paymentId),
  });

  if (!paymentData) {
    throw new Error("Payment not found");
  }

  if (paymentData.paymentMethod !== "cod") {
    throw new Error("Can only verify COD payments");
  }

  const updated = await db
    .update(payment)
    .set({
      status: "completed",
      verifiedAt: new Date(),
      verifiedBy,
      updatedAt: new Date(),
    })
    .where(eq(payment.id, paymentId))
    .returning();

  // Update order status
  await updateOrderStatus(
    paymentData.orderId,
    "payment_confirmed",
    "COD payment verified by admin",
    verifiedBy,
  );

  return updated[0];
}

/**
 * Get payment by order ID
 */
export async function getPaymentByOrderId(orderId: string) {
  return await db.query.payment.findFirst({
    where: eq(payment.orderId, orderId),
  });
}
