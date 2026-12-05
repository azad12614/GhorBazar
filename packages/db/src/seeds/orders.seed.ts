import type { product } from "../schema";
import type { VendorSeed } from "./vendors.seed";
import { db } from "../index";
import { order, orderItem, orderTracking, payment } from "../schema";
import { seedRecord } from "./seed-record";

export async function seedOrders(context: {
  buyerId: string;
  productRecords: (typeof product.$inferSelect)[];
  vendorRecords: VendorSeed[];
}) {
  console.log("📦 Creating sample order...");

  const { buyerId, productRecords, vendorRecords } = context;

  const orderId = crypto.randomUUID();
  const orderNumber = "ORD-202602-00001";

  await db.insert(order).values({
    id: orderId,
    orderNumber,
    userId: buyerId,
    status: "delivered",
    subtotal: "9600.00",
    deliveryFee: "0.00",
    tax: "0.00",
    discount: "0.00",
    total: "9600.00",
    deliveryFullName: "Demo Buyer",
    deliveryPhoneNumber: "+8801711223344",
    deliveryAddressLine1: "456 Residential Road",
    deliveryAddressLine2: "Apt 3B",
    deliveryCity: "Dhaka",
    deliveryDistrict: "Dhaka",
    deliveryPostalCode: "1200",
    notes: "Please deliver before 5 PM",
    deliveredAt: new Date(),
  });

  const orderItems = [
    {
      id: crypto.randomUUID(),
      orderId,
      productId: seedRecord(productRecords, 4).id,
      vendorId: seedRecord(vendorRecords, 0).id,
      productName: seedRecord(productRecords, 4).name,
      productSlug: seedRecord(productRecords, 4).slug,
      thumbnailUrl: seedRecord(productRecords, 4).thumbnailUrl,
      quantity: 20,
      unitPrice: "500.00",
      salePrice: "480.00",
      subtotal: "9600.00",
      status: "confirmed" as const,
      stockReservedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      stockReleasedAt: new Date(),
    },
  ];

  const insertedOrderItems = await db
    .insert(orderItem)
    .values(orderItems.filter((i) => i.productId && i.vendorId))
    .returning();

  const trackingEntries = [
    {
      id: crypto.randomUUID(),
      orderId,
      status: "pending" as const,
      notes: "Order placed",
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "payment_confirmed" as const,
      notes: "Payment verified",
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "processing" as const,
      notes: "Order is being prepared",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "shipped" as const,
      notes: "Order shipped via courier",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "delivered" as const,
      notes: "Successfully delivered",
      createdAt: new Date(),
    },
  ];

  await db.insert(orderTracking).values(trackingEntries);
  console.log(`✅ Created order with tracking entries`);

  console.log("💳 Creating payment...");

  const paymentId = crypto.randomUUID();
  await db.insert(payment).values({
    id: paymentId,
    orderId,
    userId: buyerId,
    paymentMethod: "bkash",
    status: "completed",
    amount: "9600.00",
    refundedAmount: "0.00",
    transactionId: "BKASH-TXN-123456789",
    gatewayResponse: JSON.stringify({
      status: "success",
      message: "Payment completed",
    }),
    verifiedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    payerPhone: "+8801711223344",
  });

  console.log("✅ Created payment record");

  return { orderId, orderNumber, orderItems: insertedOrderItems };
}
