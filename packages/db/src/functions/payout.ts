import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
import { db } from "../index";
import { user, vendorProfile } from "../schema/auth";
import { order, orderItem } from "../schema/order";
import { vendorPayout, adminActivityLog } from "../schema/admin";

// Payout record type
type PayoutRecord = typeof vendorPayout.$inferSelect;

// ─── US-6.5: Vendor Payout Management ──────────────────────────────

/**
 * Get all vendors with their payout summary for a given period.
 * Only includes orders with status "delivered" in the calculation.
 * Commission = 5% of product sales (shipping excluded).
 */
export async function getVendorPayoutSummary(options: {
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  status?: "pending" | "paid" | "all";
  search?: string;
  page?: number;
  limit?: number;
}) {
  const {
    periodStart,
    periodEnd,
    status = "all",
    search,
    page = 1,
    limit = 20,
  } = options;
  const offset = (page - 1) * limit;

  // Get all vendors with their sales totals for delivered orders in the period
  const conditions = [eq(user.role, "vendor")];

  if (search) {
    conditions.push(
      sql`(${user.name} ILIKE ${"%" + search + "%"} OR ${user.email} ILIKE ${"%" + search + "%"} OR ${vendorProfile.businessName} ILIKE ${"%" + search + "%"})`,
    );
  }

  // Get vendors with their sales data
  const vendors = await db
    .select({
      vendorId: user.id,
      vendorName: user.name,
      vendorEmail: user.email,
      businessName: vendorProfile.businessName,
      totalSales: sql<string>`coalesce(
        (
          SELECT cast(sum(cast(oi.subtotal as numeric)) as numeric(12,2))
          FROM order_item oi
          INNER JOIN "order" o ON oi.order_id = o.id
          WHERE oi.vendor_id = ${user.id}
            AND o.status = 'delivered'
            AND o.delivered_at >= ${periodStart}::date
            AND o.delivered_at < (${periodEnd}::date + interval '1 day')
        ), 0
      )`,
      orderCount: sql<number>`coalesce(
        (
          SELECT cast(count(DISTINCT oi.order_id) as integer)
          FROM order_item oi
          INNER JOIN "order" o ON oi.order_id = o.id
          WHERE oi.vendor_id = ${user.id}
            AND o.status = 'delivered'
            AND o.delivered_at >= ${periodStart}::date
            AND o.delivered_at < (${periodEnd}::date + interval '1 day')
        ), 0
      )`,
    })
    .from(user)
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(and(...conditions))
    .orderBy(
      desc(sql`(
      SELECT coalesce(sum(cast(oi.subtotal as numeric)), 0)
      FROM order_item oi
      INNER JOIN "order" o ON oi.order_id = o.id
      WHERE oi.vendor_id = ${user.id}
        AND o.status = 'delivered'
        AND o.delivered_at >= ${periodStart}::date
        AND o.delivered_at < (${periodEnd}::date + interval '1 day')
    )`),
    )
    .limit(limit)
    .offset(offset);

  // Get existing payouts for this period
  const existingPayouts: PayoutRecord[] = (await db
    .select()
    .from(vendorPayout)
    .where(
      and(
        eq(vendorPayout.periodStart, periodStart),
        eq(vendorPayout.periodEnd, periodEnd),
      ),
    )) as PayoutRecord[];

  const payoutMap = new Map(
    existingPayouts.map((p: PayoutRecord) => [p.vendorId, p]),
  );

  const COMMISSION_RATE = 5.0; // 5%

  const result = vendors.map(
    (v: {
      vendorId: string;
      vendorName: string;
      vendorEmail: string;
      businessName: string;
      totalSales: string;
      orderCount: number;
    }) => {
      const existingPayout = payoutMap.get(v.vendorId);
      const totalSales = parseFloat(v.totalSales) || 0;
      const commissionAmount =
        Math.round(totalSales * (COMMISSION_RATE / 100) * 100) / 100;
      const netPayout = Math.round((totalSales - commissionAmount) * 100) / 100;

      return {
        vendorId: v.vendorId,
        vendorName: v.vendorName,
        vendorEmail: v.vendorEmail,
        businessName: v.businessName,
        totalSales: totalSales.toFixed(2),
        commissionRate: COMMISSION_RATE.toFixed(2),
        commissionAmount: commissionAmount.toFixed(2),
        netPayout: netPayout.toFixed(2),
        orderCount: v.orderCount,
        payoutId: existingPayout?.id || null,
        payoutStatus: existingPayout?.status || "pending",
        paidAt: existingPayout?.paidAt || null,
        paymentReference: existingPayout?.paymentReference || null,
      };
    },
  );

  // Filter by payout status if specified
  const filtered =
    status === "all"
      ? result
      : result.filter(
          (r: { payoutStatus: string }) => r.payoutStatus === status,
        );

  // Total count for pagination
  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(user)
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(and(...conditions));

  return {
    vendors: filtered,
    period: { start: periodStart, end: periodEnd },
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

/**
 * Calculate payout details for a specific vendor in a given period.
 * Returns breakdown by individual orders.
 */
export async function getVendorPayoutDetail(
  vendorId: string,
  periodStart: string,
  periodEnd: string,
) {
  // Get vendor info
  const vendorInfo = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      businessName: vendorProfile.businessName,
      contactPhone: vendorProfile.contactPhone,
    })
    .from(user)
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(eq(user.id, vendorId))
    .limit(1);

  if (!vendorInfo[0]) throw new Error("Vendor not found");

  // Get all delivered orders with this vendor's items in the period
  const orderItems = await db
    .select({
      orderId: order.id,
      orderNumber: order.orderNumber,
      orderDate: order.createdAt,
      deliveredAt: order.deliveredAt,
      itemId: orderItem.id,
      productName: orderItem.productName,
      quantity: orderItem.quantity,
      unitPrice: orderItem.unitPrice,
      salePrice: orderItem.salePrice,
      subtotal: orderItem.subtotal,
    })
    .from(orderItem)
    .innerJoin(order, eq(orderItem.orderId, order.id))
    .where(
      and(
        eq(orderItem.vendorId, vendorId),
        eq(order.status, "delivered"),
        gte(order.deliveredAt, sql`${periodStart}::date`),
        lte(order.deliveredAt, sql`(${periodEnd}::date + interval '1 day')`),
      ),
    )
    .orderBy(desc(order.deliveredAt));

  // Group by order
  const orderMap = new Map<
    string,
    {
      orderId: string;
      orderNumber: string;
      orderDate: Date;
      deliveredAt: Date | null;
      items: {
        itemId: string;
        productName: string;
        quantity: number;
        unitPrice: string;
        salePrice: string | null;
        subtotal: string;
      }[];
      orderSubtotal: number;
    }
  >();

  for (const item of orderItems) {
    if (!orderMap.has(item.orderId)) {
      orderMap.set(item.orderId, {
        orderId: item.orderId,
        orderNumber: item.orderNumber,
        orderDate: item.orderDate,
        deliveredAt: item.deliveredAt,
        items: [],
        orderSubtotal: 0,
      });
    }
    const orderEntry = orderMap.get(item.orderId)!;
    orderEntry.items.push({
      itemId: item.itemId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      salePrice: item.salePrice,
      subtotal: item.subtotal,
    });
    orderEntry.orderSubtotal += parseFloat(item.subtotal);
  }

  const orders = Array.from(orderMap.values());
  const totalSales = orders.reduce((sum, o) => sum + o.orderSubtotal, 0);
  const COMMISSION_RATE = 5.0;
  const commissionAmount =
    Math.round(totalSales * (COMMISSION_RATE / 100) * 100) / 100;
  const netPayout = Math.round((totalSales - commissionAmount) * 100) / 100;

  // Check existing payout record
  const existingPayout = (await db
    .select()
    .from(vendorPayout)
    .where(
      and(
        eq(vendorPayout.vendorId, vendorId),
        eq(vendorPayout.periodStart, periodStart),
        eq(vendorPayout.periodEnd, periodEnd),
      ),
    )
    .limit(1)) as PayoutRecord[];

  return {
    vendor: vendorInfo[0],
    period: { start: periodStart, end: periodEnd },
    orders: orders.map((o) => ({
      ...o,
      orderSubtotal: o.orderSubtotal.toFixed(2),
    })),
    summary: {
      totalSales: totalSales.toFixed(2),
      commissionRate: COMMISSION_RATE.toFixed(2),
      commissionAmount: commissionAmount.toFixed(2),
      netPayout: netPayout.toFixed(2),
      orderCount: orders.length,
    },
    payout: existingPayout[0] || null,
  };
}

/**
 * Create or update a vendor payout record for a given period.
 */
export async function createVendorPayout(
  vendorId: string,
  periodStart: string,
  periodEnd: string,
  adminId: string,
) {
  // Calculate the payout
  const detail = await getVendorPayoutDetail(vendorId, periodStart, periodEnd);

  // Check for existing payout
  const existing = (await db
    .select()
    .from(vendorPayout)
    .where(
      and(
        eq(vendorPayout.vendorId, vendorId),
        eq(vendorPayout.periodStart, periodStart),
        eq(vendorPayout.periodEnd, periodEnd),
      ),
    )
    .limit(1)) as PayoutRecord[];

  if (existing[0]) {
    // Update existing payout with recalculated values
    if (existing[0].status === "paid") {
      throw new Error(
        "Cannot update a payout that has already been marked as paid",
      );
    }

    const [updated] = await db
      .update(vendorPayout)
      .set({
        totalSales: detail.summary.totalSales,
        commissionRate: detail.summary.commissionRate,
        commissionAmount: detail.summary.commissionAmount,
        netPayout: detail.summary.netPayout,
        orderCount: String(detail.summary.orderCount),
      })
      .where(eq(vendorPayout.id, existing[0].id))
      .returning();

    return updated;
  }

  // Create new payout record
  const [created] = await db
    .insert(vendorPayout)
    .values({
      id: crypto.randomUUID(),
      vendorId,
      periodStart,
      periodEnd,
      totalSales: detail.summary.totalSales,
      commissionRate: detail.summary.commissionRate,
      commissionAmount: detail.summary.commissionAmount,
      netPayout: detail.summary.netPayout,
      orderCount: String(detail.summary.orderCount),
      status: "pending",
    })
    .returning();

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "other",
    targetUserId: vendorId,
    description: `Created payout record for period ${periodStart} to ${periodEnd} (Net: ৳${detail.summary.netPayout})`,
  });

  return created;
}

/**
 * Mark a vendor payout as paid.
 */
export async function markPayoutAsPaid(
  payoutId: string,
  adminId: string,
  paymentReference: string,
  notes?: string,
) {
  const existing = (await db
    .select()
    .from(vendorPayout)
    .where(eq(vendorPayout.id, payoutId))
    .limit(1)) as PayoutRecord[];

  if (!existing[0]) throw new Error("Payout record not found");
  if (existing[0].status === "paid")
    throw new Error("Payout has already been marked as paid");

  const [updated] = await db
    .update(vendorPayout)
    .set({
      status: "paid",
      paidAt: new Date(),
      paidBy: adminId,
      paymentReference,
      notes: notes || existing[0].notes,
    })
    .where(eq(vendorPayout.id, payoutId))
    .returning();

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "other",
    targetUserId: existing[0].vendorId,
    description: `Marked payout as paid (Ref: ${paymentReference}, Amount: ৳${existing[0].netPayout})`,
  });

  return updated;
}

/**
 * Get payout history for a specific vendor.
 */
export async function getVendorPayoutHistory(
  vendorId: string,
  page = 1,
  limit = 20,
) {
  const offset = (page - 1) * limit;

  const payouts = await db
    .select({
      id: vendorPayout.id,
      periodStart: vendorPayout.periodStart,
      periodEnd: vendorPayout.periodEnd,
      totalSales: vendorPayout.totalSales,
      commissionRate: vendorPayout.commissionRate,
      commissionAmount: vendorPayout.commissionAmount,
      netPayout: vendorPayout.netPayout,
      orderCount: vendorPayout.orderCount,
      status: vendorPayout.status,
      paidAt: vendorPayout.paidAt,
      paymentReference: vendorPayout.paymentReference,
      notes: vendorPayout.notes,
      createdAt: vendorPayout.createdAt,
    })
    .from(vendorPayout)
    .where(eq(vendorPayout.vendorId, vendorId))
    .orderBy(desc(vendorPayout.periodEnd))
    .limit(limit)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(vendorPayout)
    .where(eq(vendorPayout.vendorId, vendorId));

  return {
    payouts,
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}

/**
 * Get all payouts across all vendors with filters.
 */
export async function getAllPayouts(options: {
  status?: "pending" | "paid";
  page?: number;
  limit?: number;
}) {
  const { status, page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (status) {
    conditions.push(eq(vendorPayout.status, status));
  }
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const payouts = await db
    .select({
      id: vendorPayout.id,
      vendorId: vendorPayout.vendorId,
      vendorName: user.name,
      vendorEmail: user.email,
      businessName: vendorProfile.businessName,
      periodStart: vendorPayout.periodStart,
      periodEnd: vendorPayout.periodEnd,
      totalSales: vendorPayout.totalSales,
      commissionAmount: vendorPayout.commissionAmount,
      netPayout: vendorPayout.netPayout,
      orderCount: vendorPayout.orderCount,
      status: vendorPayout.status,
      paidAt: vendorPayout.paidAt,
      paymentReference: vendorPayout.paymentReference,
      createdAt: vendorPayout.createdAt,
    })
    .from(vendorPayout)
    .innerJoin(user, eq(vendorPayout.vendorId, user.id))
    .innerJoin(vendorProfile, eq(user.id, vendorProfile.userId))
    .where(whereClause)
    .orderBy(desc(vendorPayout.createdAt))
    .limit(limit)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(vendorPayout)
    .where(whereClause);

  return {
    payouts,
    pagination: {
      totalCount: totalResult[0]?.count || 0,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      currentPage: page,
      pageSize: limit,
    },
  };
}
