import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "../index";
import {
  notification,
  type notificationTypeEnum,
} from "../schema/notification";

/**
 * Create notification
 */
export async function createNotification(data: {
  userId: string;
  type: (typeof notificationTypeEnum.enumValues)[number];
  title: string;
  message: string;
  resourceType?: string;
  resourceId?: string;
  actionUrl?: string;
  metadata?: unknown;
}) {
  const newNotification = await db
    .insert(notification)
    .values({
      id: crypto.randomUUID(),
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      resourceType: data.resourceType,
      resourceId: data.resourceId,
      actionUrl: data.actionUrl,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      status: "unread",
    })
    .returning();

  return newNotification[0];
}

/**
 * Get user notifications
 */
export async function getUserNotifications(
  userId: string,
  limit = 20,
  offset = 0,
) {
  const notifications = await db.query.notification.findMany({
    where: eq(notification.userId, userId),
    orderBy: [desc(notification.createdAt)],
    limit,
    offset,
  });

  return notifications;
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(
  notificationId: string,
  userId: string,
) {
  const updated = await db
    .update(notification)
    .set({
      status: "read",
      readAt: new Date(),
    })
    .where(
      and(eq(notification.id, notificationId), eq(notification.userId, userId)),
    )
    .returning();

  return updated[0];
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(userId: string) {
  await db
    .update(notification)
    .set({
      status: "read",
      readAt: new Date(),
    })
    .where(
      and(eq(notification.userId, userId), eq(notification.status, "unread")),
    );
}

/**
 * Get unread notification count
 */
export async function getUnreadNotificationCount(
  userId: string,
): Promise<number> {
  const result = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(notification)
    .where(
      and(eq(notification.userId, userId), eq(notification.status, "unread")),
    );

  return result[0]?.count || 0;
}

/**
 * Delete notification
 */
export async function deleteNotification(
  notificationId: string,
  userId: string,
) {
  await db
    .delete(notification)
    .where(
      and(eq(notification.id, notificationId), eq(notification.userId, userId)),
    );
}
