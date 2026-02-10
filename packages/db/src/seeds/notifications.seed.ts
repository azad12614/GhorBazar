import { db } from "../index";
import { notification } from "../schema";

export async function seedNotifications(context: {
  buyerId: string;
  vendorRecords: any[];
  orderId: string;
  orderNumber: string;
}) {
  console.log("🔔 Creating notifications...");

  const { buyerId, vendorRecords, orderId, orderNumber } = context;

  const notifications = [
    {
      id: crypto.randomUUID(),
      userId: buyerId,
      type: "order_delivered" as const,
      status: "unread" as const,
      title: "Order Delivered",
      message: `Your order ${orderNumber} has been delivered successfully!`,
      resourceType: "order",
      resourceId: orderId,
      actionUrl: `/orders/${orderId}`,
    },
    {
      id: crypto.randomUUID(),
      userId: vendorRecords[0]?.id,
      type: "vendor_new_order" as const,
      status: "read" as const,
      title: "New Order Received",
      message: `You have received a new order ${orderNumber}`,
      resourceType: "order",
      resourceId: orderId,
      actionUrl: `/vendor/orders/${orderId}`,
      readAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  ];

  await db.insert(notification).values(notifications.filter((n) => n.userId));
  console.log(`✅ Created notifications`);
}
