import { eq, and, or, desc, asc, sql, ilike } from "drizzle-orm";
import { db } from "../index";
import { user, vendorProfile } from "../schema/auth";
import { order, orderTracking } from "../schema/order";
import { payment } from "../schema/payment";
import { updateOrderStatus } from "./order";
import { product, category, subcategory } from "../schema/products";
import { banner, featuredProduct } from "../schema/homepage";
import {
  adminActivityLog,
  vendorDocument,
  platformSetting,
} from "../schema/admin";

// ─── US-6.1: Platform Overview ──────────────────────────────────────

export async function getPlatformMetrics() {
  // User counts by role
  const userCounts = await db
    .select({
      role: user.role,
      count: sql<number>`cast(count(*) as integer)`,
    })
    .from(user)
    .groupBy(user.role);

  // Order counts by status, sorted by most recent activity first
  const orderCounts = await db
    .select({
      status: order.status,
      count: sql<number>`cast(count(*) as integer)`,
      latest: sql<string>`max(${order.createdAt})`,
    })
    .from(order)
    .groupBy(order.status)
    .orderBy(sql`max(${order.createdAt}) desc`);

  // Revenue totals
  const revenueResult = await db
    .select({
      totalRevenue: sql<string>`coalesce(sum(cast(${order.total} as numeric)), 0)`,
      totalOrders: sql<number>`cast(count(*) as integer)`,
    })
    .from(order)
    .where(
      or(
        eq(order.status, "delivered"),
        eq(order.status, "payment_confirmed"),
        eq(order.status, "processing"),
        eq(order.status, "ready_to_ship"),
        eq(order.status, "shipped"),
        eq(order.status, "in_transit"),
        eq(order.status, "out_for_delivery"),
      ),
    );

  // Product counts
  const productCounts = await db
    .select({
      total: sql<number>`cast(count(*) as integer)`,
      active: sql<number>`cast(count(*) filter (where ${product.status} = 'active') as integer)`,
    })
    .from(product);

  // Pending vendor documents
  const pendingDocuments = await db
    .select({
      count: sql<number>`cast(count(*) as integer)`,
    })
    .from(vendorDocument)
    .where(eq(vendorDocument.verificationStatus, "pending"));

  return {
    users: {
      buyers:
        userCounts.find(
          (u: { role: string; count: number }) => u.role === "buyer",
        )?.count || 0,
      vendors:
        userCounts.find(
          (u: { role: string; count: number }) => u.role === "vendor",
        )?.count || 0,
      admins:
        userCounts.find(
          (u: { role: string; count: number }) => u.role === "admin",
        )?.count || 0,
      total: userCounts.reduce(
        (sum: number, u: { role: string; count: number }) => sum + u.count,
        0,
      ),
    },
    orders: {
      byStatus: orderCounts.map((o: { status: string; count: number }) => ({
        status: o.status,
        count: o.count,
      })),
      total: orderCounts.reduce(
        (sum: number, o: { status: string; count: number }) => sum + o.count,
        0,
      ),
    },
    revenue: {
      total: revenueResult[0]?.totalRevenue || "0",
      paidOrders: revenueResult[0]?.totalOrders || 0,
    },
    products: {
      total: productCounts[0]?.total || 0,
      active: productCounts[0]?.active || 0,
    },
    pendingDocuments: pendingDocuments[0]?.count || 0,
  };
}

export async function getRecentActivity(limit = 20) {
  const activities = await db.query.adminActivityLog.findMany({
    orderBy: [desc(adminActivityLog.createdAt)],
    limit,
    with: {
      admin: true,
    },
  });

  return activities;
}

// ─── US-6.2: User and Vendor Management ─────────────────────────────

export async function getAllUsers(options: {
  role?: "buyer" | "vendor" | "admin";
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { role, search, page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (role) {
    conditions.push(eq(user.role, role));
  }

  if (search) {
    conditions.push(
      or(ilike(user.name, `%${search}%`), ilike(user.email, `%${search}%`)),
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      image: user.image,
      createdAt: user.createdAt,
      verificationStatus: vendorProfile.verificationStatus,
    })
    .from(user)
    .leftJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(whereClause)
    .orderBy(desc(user.createdAt))
    .limit(limit)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(user)
    .where(whereClause);

  return {
    users,
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

export async function getAllVendors(options: {
  verificationStatus?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { verificationStatus, search, page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const conditions = [eq(user.role, "vendor")];

  if (verificationStatus) {
    conditions.push(eq(vendorProfile.verificationStatus, verificationStatus));
  }

  if (search) {
    const searchConditions = [
      ilike(user.name, `%${search}%`),
      ilike(user.email, `%${search}%`),
      ilike(vendorProfile.businessName, `%${search}%`),
    ].filter((c): c is NonNullable<typeof c> => c !== undefined);

    if (searchConditions.length > 0) {
      conditions.push(or(...searchConditions)!);
    }
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const vendors = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      profileId: vendorProfile.id,
      businessName: vendorProfile.businessName,
      contactPhone: vendorProfile.contactPhone,
      contactAddress: vendorProfile.contactAddress,
      verificationStatus: vendorProfile.verificationStatus,
    })
    .from(user)
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(whereClause)
    .orderBy(desc(user.createdAt))
    .limit(limit)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(user)
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(whereClause);

  return {
    vendors,
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

export async function getVendorDetail(vendorUserId: string) {
  const vendor = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      profileId: vendorProfile.id,
      businessName: vendorProfile.businessName,
      contactPhone: vendorProfile.contactPhone,
      contactAddress: vendorProfile.contactAddress,
      verificationStatus: vendorProfile.verificationStatus,
    })
    .from(user)
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(eq(user.id, vendorUserId))
    .limit(1);

  if (!vendor[0]) return null;

  // Get vendor documents
  const documents = await db
    .select()
    .from(vendorDocument)
    .where(eq(vendorDocument.vendorProfileId, vendor[0].profileId));

  // Get product count
  const productCount = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(product)
    .where(eq(product.vendorId, vendorUserId));

  return {
    ...vendor[0],
    documents,
    productCount: productCount[0]?.count || 0,
  };
}

export async function approveVendorDocument(
  documentId: string,
  adminId: string,
) {
  const doc = await db
    .select()
    .from(vendorDocument)
    .where(eq(vendorDocument.id, documentId))
    .limit(1);

  if (!doc[0]) throw new Error("Document not found");

  await db
    .update(vendorDocument)
    .set({
      verificationStatus: "approved",
      verifiedBy: adminId,
      verifiedAt: new Date(),
      rejectionReason: null,
    })
    .where(eq(vendorDocument.id, documentId));

  // Check if all documents for this vendor are approved
  const allDocs = await db
    .select()
    .from(vendorDocument)
    .where(eq(vendorDocument.vendorProfileId, doc[0].vendorProfileId));

  const allApproved = allDocs.every(
    (d: { id: string; verificationStatus: string }) =>
      d.id === documentId || d.verificationStatus === "approved",
  );

  if (allApproved && allDocs.length > 0) {
    await db
      .update(vendorProfile)
      .set({ verificationStatus: "approved" })
      .where(eq(vendorProfile.id, doc[0].vendorProfileId));
  }

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "vendor_approve",
    targetResourceId: documentId,
    description: `Approved vendor document (${doc[0].documentType})`,
  });
}

export async function rejectVendorDocument(
  documentId: string,
  adminId: string,
  reason: string,
) {
  const doc = await db
    .select()
    .from(vendorDocument)
    .where(eq(vendorDocument.id, documentId))
    .limit(1);

  if (!doc[0]) throw new Error("Document not found");

  await db
    .update(vendorDocument)
    .set({
      verificationStatus: "rejected",
      verifiedBy: adminId,
      verifiedAt: new Date(),
      rejectionReason: reason,
    })
    .where(eq(vendorDocument.id, documentId));

  // Update vendor profile status
  await db
    .update(vendorProfile)
    .set({ verificationStatus: "rejected" })
    .where(eq(vendorProfile.id, doc[0].vendorProfileId));

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "vendor_reject",
    targetResourceId: documentId,
    description: `Rejected vendor document (${doc[0].documentType}): ${reason}`,
  });
}

export async function suspendUser(
  userId: string,
  adminId: string,
  reason: string,
) {
  const targetUser = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!targetUser[0]) throw new Error("User not found");
  if (targetUser[0].role !== "vendor")
    throw new Error("Only vendors can be suspended");

  // Set vendor profile verification status to suspended
  await db
    .update(vendorProfile)
    .set({ verificationStatus: "suspended" })
    .where(eq(vendorProfile.userId, userId));

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "user_suspend",
    targetUserId: userId,
    description: `Suspended vendor: ${reason}`,
  });
}

export async function activateUser(userId: string, adminId: string) {
  const targetUser = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!targetUser[0]) throw new Error("User not found");
  if (targetUser[0].role !== "vendor")
    throw new Error("Only vendors can be activated");

  // Restore vendor profile verification status
  await db
    .update(vendorProfile)
    .set({ verificationStatus: "approved" })
    .where(eq(vendorProfile.userId, userId));

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "user_activate",
    targetUserId: userId,
    description: "Activated vendor account",
  });
}

// ─── Admin Product Management ────────────────────────────────────────

export async function getAdminProducts(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { status, search, page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (status) {
    conditions.push(
      eq(
        product.status,
        status as "draft" | "active" | "inactive" | "out_of_stock",
      ),
    );
  }

  if (search) {
    conditions.push(
      or(
        ilike(product.name, `%${search}%`),
        ilike(vendorProfile.businessName, `%${search}%`),
      ),
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const products = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      status: product.status,
      createdAt: product.createdAt,
      vendorId: product.vendorId,
      vendorName: vendorProfile.businessName,
      vendorStatus: vendorProfile.verificationStatus,
      categoryName: category.name,
    })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .innerJoin(category, eq(product.categoryId, category.id))
    .where(whereClause)
    .orderBy(desc(product.createdAt))
    .limit(limit)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(product)
    .innerJoin(vendorProfile, eq(product.vendorId, vendorProfile.userId))
    .where(whereClause);

  return {
    products,
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

export async function adminUpdateProductStatus(
  productId: string,
  newStatus: "active" | "inactive",
  adminId: string,
) {
  const [updated] = await db
    .update(product)
    .set({ status: newStatus })
    .where(eq(product.id, productId))
    .returning();

  if (!updated) throw new Error("Product not found");

  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: newStatus === "active" ? "product_approve" : "product_reject",
    targetResourceId: productId,
    description: `Set product "${updated.name}" to ${newStatus}`,
  });

  return updated;
}

// ─── US-6.3: Order Oversight ────────────────────────────────────────

export async function getAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { status, search, page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (status) {
    conditions.push(eq(order.status, status as any));
  }

  if (search) {
    conditions.push(
      or(
        ilike(order.orderNumber, `%${search}%`),
        ilike(order.deliveryFullName, `%${search}%`),
      ),
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orders = await db.query.order.findMany({
    where: whereClause,
    with: {
      user: true,
      items: true,
      payment: true,
    },
    orderBy: [desc(order.createdAt)],
    limit,
    offset,
  });

  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(order)
    .where(whereClause);

  return {
    orders,
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

export async function getAdminOrderDetail(orderId: string) {
  const orderData = await db.query.order.findFirst({
    where: eq(order.id, orderId),
    with: {
      user: true,
      items: {
        with: {
          product: true,
          vendor: true,
        },
      },
      tracking: {
        orderBy: [desc(orderTracking.createdAt)],
      },
      payment: true,
    },
  });

  if (!orderData) throw new Error("Order not found");

  return orderData;
}

export async function adminUpdateOrderStatus(
  orderId: string,
  newStatus: string,
  adminId: string,
  notes?: string,
) {
  await updateOrderStatus(orderId, newStatus as any, notes, adminId);

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "order_update",
    targetResourceId: orderId,
    description: `Updated order status to ${newStatus}${notes ? `: ${notes}` : ""}`,
  });
}

export async function adminVerifyCODPayment(orderId: string, adminId: string) {
  const paymentRecord = await db.query.payment.findFirst({
    where: eq(payment.orderId, orderId),
  });

  if (!paymentRecord) throw new Error("Payment not found");
  if (paymentRecord.paymentMethod !== "cod")
    throw new Error("Not a COD payment");

  await db
    .update(payment)
    .set({
      status: "completed",
      verifiedAt: new Date(),
      verifiedBy: adminId,
    })
    .where(eq(payment.id, paymentRecord.id));

  // Update order status to payment_confirmed
  await db
    .update(order)
    .set({ status: "payment_confirmed" })
    .where(eq(order.id, orderId));

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "order_update",
    targetResourceId: orderId,
    description: "Verified COD payment",
  });
}

export async function adminVerifyDigitalPayment(
  orderId: string,
  adminId: string,
  transactionId: string,
) {
  const paymentRecord = await db.query.payment.findFirst({
    where: eq(payment.orderId, orderId),
  });

  if (!paymentRecord) throw new Error("Payment not found");

  // Validate transaction ID matches buyer's provided transaction ID
  if (paymentRecord.transactionId) {
    if (paymentRecord.transactionId.trim() !== transactionId.trim()) {
      throw new Error(
        `Transaction ID mismatch. Buyer provided: ${paymentRecord.transactionId}, Admin entered: ${transactionId}`,
      );
    }
  } else {
    // If buyer didn't provide transaction ID, admin can set it now
    // (This shouldn't happen with the new flow, but keeping it for backwards compatibility)
  }

  await db
    .update(payment)
    .set({
      status: "completed",
      transactionId,
      verifiedAt: new Date(),
      verifiedBy: adminId,
    })
    .where(eq(payment.id, paymentRecord.id));

  // Update order status to payment_confirmed (digital payment flow)
  await db
    .update(order)
    .set({ status: "payment_confirmed" })
    .where(eq(order.id, orderId));

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "order_update",
    targetResourceId: orderId,
    description: `Verified digital payment (Transaction ID: ${transactionId})`,
  });
}

/**
 * Admin processes refund for an order.
 */
export async function adminProcessRefund(
  orderId: string,
  adminId: string,
  refundReason: string,
  refundTransactionId: string,
  refundPayerPhone: string,
) {
  const orderData = await db.query.order.findFirst({
    where: eq(order.id, orderId),
  });

  if (!orderData) throw new Error("Order not found");

  if (!["refund_requested", "cancelled"].includes(orderData.status)) {
    throw new Error(
      "Order must be in refund_requested or cancelled status to process refund",
    );
  }

  const paymentRecord = await db.query.payment.findFirst({
    where: eq(payment.orderId, orderId),
  });

  if (!paymentRecord) throw new Error("Payment record not found");
  if (paymentRecord.status !== "completed") {
    throw new Error("Can only refund completed payments");
  }

  // Calculate refund amount
  const totalAmount = Number.parseFloat(paymentRecord.amount);
  const currentRefunded = Number.parseFloat(paymentRecord.refundedAmount);
  const refundAmount = totalAmount - currentRefunded;

  if (refundAmount <= 0) {
    throw new Error("No amount left to refund");
  }

  // Process the refund on payment record
  await db
    .update(payment)
    .set({
      status: "refunded",
      refundedAmount: totalAmount.toFixed(2),
      refundReason,
      refundTransactionId,
      refundPayerPhone,
      refundedAt: new Date(),
      refundedBy: adminId,
      updatedAt: new Date(),
    })
    .where(eq(payment.id, paymentRecord.id));

  // Update order to refunded
  await updateOrderStatus(
    orderId,
    "refunded",
    `Refund ৳${refundAmount.toFixed(2)} processed by admin: ${refundReason}`,
    adminId,
  );

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "order_update",
    targetResourceId: orderId,
    description: `Processed refund ৳${refundAmount.toFixed(2)}: ${refundReason}`,
  });

  return { refundAmount };
}

// ─── US-6.4: Category and Content Management ────────────────────────

export async function getAdminCategories() {
  const categories = await db.query.category.findMany({
    orderBy: [asc(category.displayOrder), asc(category.name)],
    with: {
      subcategories: {
        orderBy: [asc(subcategory.displayOrder), asc(subcategory.name)],
      },
    },
  });

  // Get product counts per category
  const productCounts = await db
    .select({
      categoryId: product.categoryId,
      count: sql<number>`cast(count(*) as integer)`,
    })
    .from(product)
    .groupBy(product.categoryId);

  return categories.map((cat) => ({
    ...cat,
    productCount:
      productCounts.find(
        (p: { categoryId: string; count: number }) => p.categoryId === cat.id,
      )?.count || 0,
  }));
}

export async function createCategory(data: {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  displayOrder?: number;
}) {
  const [newCategory] = await db
    .insert(category)
    .values({
      id: crypto.randomUUID(),
      ...data,
      displayOrder: data.displayOrder ?? 0,
    })
    .returning();

  return newCategory;
}

export async function updateCategory(
  categoryId: string,
  data: Partial<{
    name: string;
    slug: string;
    description: string;
    icon: string;
    image: string;
    displayOrder: number;
    isActive: boolean;
  }>,
) {
  const [updated] = await db
    .update(category)
    .set(data)
    .where(eq(category.id, categoryId))
    .returning();

  return updated;
}

export async function deleteCategory(categoryId: string) {
  // Check if category has products
  const productCount = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(product)
    .where(eq(product.categoryId, categoryId));

  if ((productCount[0]?.count || 0) > 0) {
    throw new Error(
      "Cannot delete category with existing products. Remove or reassign products first.",
    );
  }

  await db.delete(category).where(eq(category.id, categoryId));
}

export async function createSubcategory(data: {
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder?: number;
}) {
  const [newSub] = await db
    .insert(subcategory)
    .values({
      id: crypto.randomUUID(),
      ...data,
      displayOrder: data.displayOrder ?? 0,
    })
    .returning();

  return newSub;
}

export async function updateSubcategory(
  subcategoryId: string,
  data: Partial<{
    name: string;
    slug: string;
    description: string;
    displayOrder: number;
    isActive: boolean;
  }>,
) {
  const [updated] = await db
    .update(subcategory)
    .set(data)
    .where(eq(subcategory.id, subcategoryId))
    .returning();

  return updated;
}

export async function deleteSubcategory(subcategoryId: string) {
  await db.delete(subcategory).where(eq(subcategory.id, subcategoryId));
}

// Banner management
export async function getAdminBanners() {
  return await db.query.banner.findMany({
    orderBy: [asc(banner.position), asc(banner.displayOrder)],
  });
}

export async function createBanner(data: {
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  linkText?: string;
  position: "hero" | "side_top" | "side_bottom";
  displayOrder?: number;
  startsAt?: Date | null;
  endsAt?: Date | null;
}) {
  const [newBanner] = await db
    .insert(banner)
    .values({
      id: crypto.randomUUID(),
      ...data,
      displayOrder: data.displayOrder ?? 0,
    })
    .returning();

  return newBanner;
}

export async function updateBanner(
  bannerId: string,
  data: Partial<{
    title: string;
    subtitle: string;
    imageUrl: string;
    linkUrl: string;
    linkText: string;
    position: "hero" | "side_top" | "side_bottom";
    displayOrder: number;
    isActive: boolean;
    startsAt: Date | null;
    endsAt: Date | null;
  }>,
) {
  const [updated] = await db
    .update(banner)
    .set(data)
    .where(eq(banner.id, bannerId))
    .returning();

  return updated;
}

export async function deleteBanner(bannerId: string) {
  await db.delete(banner).where(eq(banner.id, bannerId));
}

// Platform settings management
export async function getPlatformSettings() {
  return await db.query.platformSetting.findMany({
    orderBy: [asc(platformSetting.key)],
  });
}

export async function getPlatformSettingByKey(key: string) {
  return await db.query.platformSetting.findFirst({
    where: eq(platformSetting.key, key),
  });
}

// ─── Today's Deals Management ───────────────────────────────────────

export async function getAdminDeals() {
  return await db
    .select({
      id: featuredProduct.id,
      productId: featuredProduct.productId,
      productName: product.name,
      productSlug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
      discountPercentage: featuredProduct.discountPercentage,
      dealEndsAt: featuredProduct.dealEndsAt,
      displayOrder: featuredProduct.displayOrder,
      isActive: featuredProduct.isActive,
      createdAt: featuredProduct.createdAt,
    })
    .from(featuredProduct)
    .innerJoin(product, eq(featuredProduct.productId, product.id))
    .where(eq(featuredProduct.sectionType, "deal"))
    .orderBy(
      asc(featuredProduct.displayOrder),
      desc(featuredProduct.createdAt),
    );
}

export async function addAdminDeal({
  productId,
  discountPercentage,
  dealEndsAt,
  displayOrder = 0,
}: {
  productId: string;
  discountPercentage?: number;
  dealEndsAt: Date;
  displayOrder?: number;
}) {
  const [deal] = await db
    .insert(featuredProduct)
    .values({
      id: crypto.randomUUID(),
      productId,
      sectionType: "deal",
      discountPercentage: discountPercentage ?? null,
      dealEndsAt,
      displayOrder,
      isActive: true,
    })
    .returning();
  return deal;
}

export async function updateAdminDeal(
  dealId: string,
  data: Partial<{
    discountPercentage: number | null;
    dealEndsAt: Date;
    displayOrder: number;
    isActive: boolean;
  }>,
) {
  const [updated] = await db
    .update(featuredProduct)
    .set(data)
    .where(eq(featuredProduct.id, dealId))
    .returning();
  return updated;
}

export async function removeAdminDeal(dealId: string) {
  await db.delete(featuredProduct).where(eq(featuredProduct.id, dealId));
}

export async function searchActiveProducts(query: string, limit = 20) {
  return await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price: product.price,
      salePrice: product.salePrice,
      stockQuantity: product.stockQuantity,
    })
    .from(product)
    .where(and(eq(product.status, "active"), ilike(product.name, `%${query}%`)))
    .orderBy(asc(product.name))
    .limit(limit);
}

export async function upsertPlatformSetting(
  key: string,
  value: string,
  adminId: string,
  description?: string,
) {
  const existing = await db.query.platformSetting.findFirst({
    where: eq(platformSetting.key, key),
  });

  if (existing) {
    const [updated] = await db
      .update(platformSetting)
      .set({ value, description, updatedBy: adminId })
      .where(eq(platformSetting.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(platformSetting)
    .values({
      id: crypto.randomUUID(),
      key,
      value,
      description,
      updatedBy: adminId,
    })
    .returning();

  return created;
}
