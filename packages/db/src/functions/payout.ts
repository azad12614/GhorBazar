import { z } from "zod";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
import { db } from "../index";
import { user, vendorProfile } from "../schema/auth";
import { order, orderItem } from "../schema/order";
import { vendorPayout, adminActivityLog } from "../schema/admin";

type PayoutRecord = typeof vendorPayout.$inferSelect;

// Raw SQL has no inferred type, so the rows are parsed.
const monthlySalesResult = z.object({
  rows: z.array(
    z.object({
      month: z.number(),
      gross_sales: z.string(),
      order_count: z.number(),
    }),
  ),
});

const paidTotalsResult = z.object({
  rows: z.array(
    z.object({
      total_paid_sales: z.string(),
      total_paid_net: z.string(),
      total_paid_commission: z.string(),
      paid_count: z.number(),
    }),
  ),
});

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

  // Get existing payouts for this period (there may be multiple per vendor — paid + pending)
  const existingPayouts = await db
    .select()
    .from(vendorPayout)
    .where(
      and(
        eq(vendorPayout.periodStart, periodStart),
        eq(vendorPayout.periodEnd, periodEnd),
      ),
    );

  // Group payouts by vendor — separate paid vs pending
  const paidPayoutsByVendor = new Map<string, PayoutRecord[]>();
  const pendingPayoutByVendor = new Map<string, PayoutRecord>();

  for (const p of existingPayouts) {
    if (p.status === "paid") {
      const list = paidPayoutsByVendor.get(p.vendorId) || [];
      list.push(p);
      paidPayoutsByVendor.set(p.vendorId, list);
    } else {
      // Keep only the latest pending payout per vendor
      pendingPayoutByVendor.set(p.vendorId, p);
    }
  }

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
      const pendingPayout = pendingPayoutByVendor.get(v.vendorId);
      const paidPayouts = paidPayoutsByVendor.get(v.vendorId) || [];

      const totalPeriodSales = parseFloat(v.totalSales) || 0;

      // Sum up what has already been paid out
      const alreadyPaidSales = paidPayouts.reduce(
        (sum, p) => sum + (parseFloat(p.totalSales) || 0),
        0,
      );

      // Unpaid sales = total period sales minus already paid out amounts
      const unpaidSales = Math.max(0, totalPeriodSales - alreadyPaidSales);
      const commissionAmount =
        Math.round(unpaidSales * (COMMISSION_RATE / 100) * 100) / 100;
      const netPayout =
        Math.round((unpaidSales - commissionAmount) * 100) / 100;

      // If there's a pending payout, show it; if everything is paid, show paid status
      const effectivePayout =
        pendingPayout ||
        (paidPayouts.length > 0 ? paidPayouts[paidPayouts.length - 1] : null);
      const effectiveStatus: "pending" | "paid" = pendingPayout
        ? "pending"
        : unpaidSales > 0
          ? "pending" // New orders exist but no pending payout yet
          : paidPayouts.length > 0
            ? "paid"
            : "pending";

      // Gross commission and net payable (on full period sales)
      const grossCommission =
        Math.round(totalPeriodSales * (COMMISSION_RATE / 100) * 100) / 100;
      const grossNetPayable =
        Math.round((totalPeriodSales - grossCommission) * 100) / 100;

      // Already paid net amount (from paid payout records)
      const alreadyPaidNet = paidPayouts.reduce(
        (sum, p) => sum + (parseFloat(p.netPayout) || 0),
        0,
      );

      return {
        vendorId: v.vendorId,
        vendorName: v.vendorName,
        vendorEmail: v.vendorEmail,
        businessName: v.businessName,
        // Gross figures (never go to 0 after payment)
        grossSales: totalPeriodSales.toFixed(2),
        grossCommission: grossCommission.toFixed(2),
        grossNetPayable: grossNetPayable.toFixed(2),
        // Unpaid figures (for "mark as paid" logic)
        totalSales: unpaidSales.toFixed(2),
        commissionRate: COMMISSION_RATE.toFixed(2),
        commissionAmount: commissionAmount.toFixed(2),
        netPayout: netPayout.toFixed(2),
        orderCount: v.orderCount,
        payoutId: pendingPayout?.id || null,
        payoutStatus: effectiveStatus,
        paidAt: effectivePayout?.paidAt || null,
        paymentReference: effectivePayout?.paymentReference || null,
        // Already disbursed
        alreadyPaidTotal: alreadyPaidSales.toFixed(2),
        alreadyPaidNet: alreadyPaidNet.toFixed(2),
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

  // ─── Overview metrics (computed from ALL vendors in result, not just filtered page) ───
  const overview = result.reduce(
    (acc, v) => {
      acc.grossSales += parseFloat(v.grossSales);
      acc.totalCommission += parseFloat(v.grossCommission);
      acc.totalNetPayable += parseFloat(v.grossNetPayable);
      acc.totalPaid += parseFloat(v.alreadyPaidNet);
      acc.totalPending += parseFloat(v.netPayout);
      if (v.payoutStatus === "paid") acc.paidVendorCount++;
      else acc.pendingVendorCount++;
      return acc;
    },
    {
      grossSales: 0,
      totalCommission: 0,
      totalNetPayable: 0,
      totalPaid: 0,
      totalPending: 0,
      paidVendorCount: 0,
      pendingVendorCount: 0,
    },
  );

  return {
    vendors: filtered,
    overview: {
      grossSales: overview.grossSales.toFixed(2),
      totalCommission: overview.totalCommission.toFixed(2),
      totalNetPayable: overview.totalNetPayable.toFixed(2),
      totalPaid: overview.totalPaid.toFixed(2),
      totalPending: overview.totalPending.toFixed(2),
      paidVendorCount: overview.paidVendorCount,
      pendingVendorCount: overview.pendingVendorCount,
      vendorCount: result.length,
    },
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
  const existingPayout = await db
    .select()
    .from(vendorPayout)
    .where(
      and(
        eq(vendorPayout.vendorId, vendorId),
        eq(vendorPayout.periodStart, periodStart),
        eq(vendorPayout.periodEnd, periodEnd),
      ),
    )
    .limit(1);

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
 * If a paid payout already exists, a new payout is created for the remaining unpaid orders.
 */
export async function createVendorPayout(
  vendorId: string,
  periodStart: string,
  periodEnd: string,
  adminId: string,
) {
  // Calculate the full period detail
  const detail = await getVendorPayoutDetail(vendorId, periodStart, periodEnd);

  // Get ALL existing payouts for this vendor + period
  const existingPayouts = await db
    .select()
    .from(vendorPayout)
    .where(
      and(
        eq(vendorPayout.vendorId, vendorId),
        eq(vendorPayout.periodStart, periodStart),
        eq(vendorPayout.periodEnd, periodEnd),
      ),
    );

  // Sum up already-paid amounts
  const paidPayouts = existingPayouts.filter((p) => p.status === "paid");
  const alreadyPaidSales = paidPayouts.reduce(
    (sum, p) => sum + (parseFloat(p.totalSales) || 0),
    0,
  );

  // Find any existing pending payout
  const pendingPayout = existingPayouts.find((p) => p.status === "pending");

  // Calculate unpaid portion
  const totalPeriodSales = parseFloat(detail.summary.totalSales) || 0;
  const unpaidSales = Math.max(0, totalPeriodSales - alreadyPaidSales);

  if (unpaidSales <= 0) {
    throw new Error("No unpaid sales to create a payout for");
  }

  const COMMISSION_RATE = 5.0;
  const commissionAmount =
    Math.round(unpaidSales * (COMMISSION_RATE / 100) * 100) / 100;
  const netPayout = Math.round((unpaidSales - commissionAmount) * 100) / 100;

  // Count orders not covered by paid payouts
  const paidOrderCount = paidPayouts.reduce(
    (sum, p) => sum + (parseInt(p.orderCount) || 0),
    0,
  );
  const unpaidOrderCount = Math.max(
    0,
    detail.summary.orderCount - paidOrderCount,
  );

  if (pendingPayout) {
    // Update existing pending payout with recalculated values
    const [updated] = await db
      .update(vendorPayout)
      .set({
        totalSales: unpaidSales.toFixed(2),
        commissionRate: COMMISSION_RATE.toFixed(2),
        commissionAmount: commissionAmount.toFixed(2),
        netPayout: netPayout.toFixed(2),
        orderCount: String(unpaidOrderCount),
      })
      .where(eq(vendorPayout.id, pendingPayout.id))
      .returning();

    return updated;
  }

  // Create new payout record (paid payouts remain untouched)
  const [created] = await db
    .insert(vendorPayout)
    .values({
      id: crypto.randomUUID(),
      vendorId,
      periodStart,
      periodEnd,
      totalSales: unpaidSales.toFixed(2),
      commissionRate: COMMISSION_RATE.toFixed(2),
      commissionAmount: commissionAmount.toFixed(2),
      netPayout: netPayout.toFixed(2),
      orderCount: String(unpaidOrderCount),
      status: "pending",
    })
    .returning();

  // Log activity
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    adminId,
    actionType: "other",
    targetUserId: vendorId,
    description: `Created payout record for period ${periodStart} to ${periodEnd} (Net: ৳${netPayout.toFixed(2)})`,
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
  const existing = await db
    .select()
    .from(vendorPayout)
    .where(eq(vendorPayout.id, payoutId))
    .limit(1);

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

/**
 * Get yearly payout overview with monthly breakdown.
 * Aggregates all delivered order sales by month for the given year.
 */
export async function getYearlyPayoutOverview(year: number) {
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;

  // Get monthly sales breakdown from delivered orders
  const monthlySales = monthlySalesResult.parse(
    await db.execute(sql`
    SELECT
      EXTRACT(MONTH FROM o.delivered_at)::integer AS month,
      COALESCE(SUM(CAST(oi.subtotal AS numeric)), 0)::numeric(12,2) AS gross_sales,
      COUNT(DISTINCT o.id)::integer AS order_count
    FROM order_item oi
    INNER JOIN "order" o ON oi.order_id = o.id
    WHERE o.status = 'delivered'
      AND o.delivered_at >= ${yearStart}::date
      AND o.delivered_at < (${yearEnd}::date + interval '1 day')
    GROUP BY EXTRACT(MONTH FROM o.delivered_at)
    ORDER BY month
  `),
  );

  // Get total paid out for the year from payout records
  const paidResult = paidTotalsResult.parse(
    await db.execute(sql`
    SELECT
      COALESCE(SUM(CAST(total_sales AS numeric)), 0)::numeric(12,2) AS total_paid_sales,
      COALESCE(SUM(CAST(net_payout AS numeric)), 0)::numeric(12,2) AS total_paid_net,
      COALESCE(SUM(CAST(commission_amount AS numeric)), 0)::numeric(12,2) AS total_paid_commission,
      COUNT(*)::integer AS paid_count
    FROM vendor_payout
    WHERE status = 'paid'
      AND period_start >= ${yearStart}::date
      AND period_end <= ${yearEnd}::date
  `),
  );

  const COMMISSION_RATE = 5.0;

  // Build monthly breakdown (12 months)
  const salesByMonth = new Map<
    number,
    { grossSales: number; orderCount: number }
  >();
  for (const row of monthlySales.rows) {
    salesByMonth.set(row.month, {
      grossSales: parseFloat(row.gross_sales) || 0,
      orderCount: row.order_count || 0,
    });
  }

  const monthlyBreakdown = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const data = salesByMonth.get(month) || { grossSales: 0, orderCount: 0 };
    const commission =
      Math.round(data.grossSales * (COMMISSION_RATE / 100) * 100) / 100;
    const netPayable = Math.round((data.grossSales - commission) * 100) / 100;
    return {
      month,
      grossSales: data.grossSales.toFixed(2),
      commission: commission.toFixed(2),
      netPayable: netPayable.toFixed(2),
      orderCount: data.orderCount,
    };
  });

  // Yearly totals
  const yearlyGrossSales = monthlyBreakdown.reduce(
    (sum, m) => sum + parseFloat(m.grossSales),
    0,
  );
  const yearlyCommission =
    Math.round(yearlyGrossSales * (COMMISSION_RATE / 100) * 100) / 100;
  const yearlyNetPayable =
    Math.round((yearlyGrossSales - yearlyCommission) * 100) / 100;

  const paid = paidResult.rows[0];
  const totalPaidNet = parseFloat(paid?.total_paid_net || "0");
  const totalPaidCommission = parseFloat(paid?.total_paid_commission || "0");

  return {
    year,
    grossSales: yearlyGrossSales.toFixed(2),
    totalCommission: yearlyCommission.toFixed(2),
    totalNetPayable: yearlyNetPayable.toFixed(2),
    totalPaid: totalPaidNet.toFixed(2),
    totalPaidCommission: totalPaidCommission.toFixed(2),
    totalPending: Math.max(0, yearlyNetPayable - totalPaidNet).toFixed(2),
    totalOrders: monthlyBreakdown.reduce((sum, m) => sum + m.orderCount, 0),
    monthlyBreakdown,
  };
}
