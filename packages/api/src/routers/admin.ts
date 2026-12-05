import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { db, eq } from "@GhorBazar/db";
import { adminRequest, adminActivityLog } from "@GhorBazar/db/schema/admin";
import { user } from "@GhorBazar/db/schema/auth";
import {
  getPlatformMetrics,
  getRecentActivity,
  getAllUsers,
  getAllVendors,
  getVendorDetail,
  approveVendorDocument,
  rejectVendorDocument,
  suspendUser,
  activateUser,
  getAdminProducts,
  adminUpdateProductStatus,
  getAdminOrders,
  getAdminOrderDetail,
  adminUpdateOrderStatus,
  adminVerifyCODPayment,
  adminVerifyDigitalPayment,
  adminProcessRefund,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getPlatformSettings,
  upsertPlatformSetting,
  getAdminDeals,
  addAdminDeal,
  updateAdminDeal,
  removeAdminDeal,
  searchActiveProducts,
  getVendorPayoutSummary,
  getVendorPayoutDetail,
  createVendorPayout,
  markPayoutAsPaid,
  getVendorPayoutHistory,
  getAllPayouts,
  getYearlyPayoutOverview,
} from "@GhorBazar/db";
import {
  uploadFile,
  signVendorDocumentUrl,
  StorageBucket,
} from "@GhorBazar/auth/storage-service-s3";
import { protectedProcedure, o } from "../index";
import { orderStatusEnum } from "@GhorBazar/db/schema/order";
import { productStatusEnum } from "@GhorBazar/db/schema/products";

// Admin-only procedure middleware
const requireAdmin = o.middleware(async ({ context, next }) => {
  if (context.session?.user?.role !== "admin") {
    throw new ORPCError("FORBIDDEN", {
      message: "You must be an admin to perform this action",
    });
  }

  return next({
    context: {
      session: context.session,
    },
  });
});

const adminProcedure = protectedProcedure.use(requireAdmin);

// null clears the date. It is listed first so it is not coerced to 1970.
const bannerDate = z.union([z.null(), z.coerce.date()]).optional();

function rejectEndBeforeStart(startsAt?: Date | null, endsAt?: Date | null) {
  if (startsAt && endsAt && endsAt < startsAt) {
    throw new ORPCError("BAD_REQUEST", {
      message: "The end date must be after the start date",
    });
  }
}

export const adminRouter = {
  // ─── Admin Request Management (Epic 1 - existing) ──────────────────

  requestAdminAccess: protectedProcedure
    .input(
      z.object({
        reason: z
          .string()
          .min(20, "Reason must be at least 20 characters")
          .max(500, "Reason must be less than 500 characters"),
      }),
    )
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      const existingRequest = await db.query.adminRequest.findFirst({
        where: eq(adminRequest.userId, userId),
      });

      if (existingRequest) {
        if (existingRequest.status === "pending") {
          throw new ORPCError("BAD_REQUEST", {
            message:
              "You already have a pending admin request. Please wait for admin approval.",
          });
        } else if (existingRequest.status === "approved") {
          throw new ORPCError("BAD_REQUEST", {
            message: "You are already an admin.",
          });
        } else if (existingRequest.status === "rejected") {
          throw new ORPCError("BAD_REQUEST", {
            message: `Your previous admin request was rejected. Reason: ${existingRequest.rejectionReason || "Not specified"}. You cannot submit another request.`,
          });
        }
      }

      const [newRequest] = await db
        .insert(adminRequest)
        .values({
          id: crypto.randomUUID(),
          userId,
          reason: input.reason,
          status: "pending",
        })
        .returning();

      return {
        success: true,
        message: "Admin access request submitted successfully",
        request: newRequest,
      };
    }),

  getMyAdminRequest: protectedProcedure
    .input(z.void())
    .handler(async ({ context }) => {
      const userId = context.session.user.id;

      const request = await db.query.adminRequest.findFirst({
        where: eq(adminRequest.userId, userId),
        with: {
          reviewer: true,
        },
      });

      return request || null;
    }),

  getAllAdminRequests: adminProcedure
    .input(
      z.object({
        status: z
          .enum(["all", "pending", "approved", "rejected"])
          .default("pending"),
      }),
    )
    .handler(async ({ input }) => {
      const requests = await db.query.adminRequest.findMany({
        where:
          input.status === "all"
            ? undefined
            : eq(adminRequest.status, input.status),
        with: {
          user: true,
          reviewer: true,
        },
      });

      return requests;
    }),

  approveAdminRequest: adminProcedure
    .input(
      z.object({
        requestId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const adminId = context.session.user.id;

      const request = await db.query.adminRequest.findFirst({
        where: eq(adminRequest.id, input.requestId),
      });

      if (!request) {
        throw new ORPCError("NOT_FOUND", {
          message: "Admin request not found",
        });
      }

      if (request.status !== "pending") {
        throw new ORPCError("BAD_REQUEST", {
          message: `Request has already been ${request.status}`,
        });
      }

      await db
        .update(adminRequest)
        .set({
          status: "approved",
          reviewedBy: adminId,
          reviewedAt: new Date(),
        })
        .where(eq(adminRequest.id, input.requestId));

      await db
        .update(user)
        .set({ role: "admin" })
        .where(eq(user.id, request.userId));

      await db.insert(adminActivityLog).values({
        id: crypto.randomUUID(),
        adminId,
        actionType: "user_activate",
        targetUserId: request.userId,
        description: `Approved admin request and promoted user to admin`,
      });

      return {
        success: true,
        message: "Admin request approved and user promoted to admin",
      };
    }),

  rejectAdminRequest: adminProcedure
    .input(
      z.object({
        requestId: z.string(),
        reason: z
          .string()
          .min(10, "Rejection reason must be at least 10 characters")
          .max(500, "Rejection reason must be less than 500 characters"),
      }),
    )
    .handler(async ({ input, context }) => {
      const adminId = context.session.user.id;

      const request = await db.query.adminRequest.findFirst({
        where: eq(adminRequest.id, input.requestId),
      });

      if (!request) {
        throw new ORPCError("NOT_FOUND", {
          message: "Admin request not found",
        });
      }

      if (request.status !== "pending") {
        throw new ORPCError("BAD_REQUEST", {
          message: `Request has already been ${request.status}`,
        });
      }

      await db
        .update(adminRequest)
        .set({
          status: "rejected",
          reviewedBy: adminId,
          reviewedAt: new Date(),
          rejectionReason: input.reason,
        })
        .where(eq(adminRequest.id, input.requestId));

      await db.insert(adminActivityLog).values({
        id: crypto.randomUUID(),
        adminId,
        actionType: "other",
        targetUserId: request.userId,
        description: `Rejected admin request. Reason: ${input.reason}`,
      });

      return {
        success: true,
        message: "Admin request rejected",
      };
    }),

  getAdminList: adminProcedure.input(z.void()).handler(async () => {
    const admins = await db.query.user.findMany({
      where: eq(user.role, "admin"),
      columns: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return admins;
  }),

  // ─── US-6.1: Platform Overview ──────────────────────────────────────

  getPlatformMetrics: adminProcedure.input(z.void()).handler(async () => {
    return await getPlatformMetrics();
  }),

  getRecentActivity: adminProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getRecentActivity(input.limit);
    }),

  // ─── US-6.2: User and Vendor Management ─────────────────────────────

  getAllUsers: adminProcedure
    .input(
      z.object({
        role: z.enum(["buyer", "vendor", "admin"]).optional(),
        search: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getAllUsers(input);
    }),

  getAllVendors: adminProcedure
    .input(
      z.object({
        verificationStatus: z.string().optional(),
        search: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getAllVendors(input);
    }),

  getVendorDetail: adminProcedure
    .input(
      z.object({
        vendorUserId: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      const vendor = await getVendorDetail(input.vendorUserId);
      if (!vendor) return null;

      return {
        ...vendor,
        documents: vendor.documents.map((document) => ({
          ...document,
          documentUrl: signVendorDocumentUrl(document.documentUrl),
        })),
      };
    }),

  approveVendorDocument: adminProcedure
    .input(
      z.object({
        documentId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      await approveVendorDocument(input.documentId, context.session.user.id);
      return { success: true, message: "Document approved" };
    }),

  rejectVendorDocument: adminProcedure
    .input(
      z.object({
        documentId: z.string(),
        reason: z.string().min(10).max(500),
      }),
    )
    .handler(async ({ input, context }) => {
      await rejectVendorDocument(
        input.documentId,
        context.session.user.id,
        input.reason,
      );
      return { success: true, message: "Document rejected" };
    }),

  suspendUser: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        reason: z.string().min(10).max(500),
      }),
    )
    .handler(async ({ input, context }) => {
      await suspendUser(input.userId, context.session.user.id, input.reason);
      return { success: true, message: "User suspended" };
    }),

  activateUser: adminProcedure
    .input(
      z.object({
        userId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      await activateUser(input.userId, context.session.user.id);
      return { success: true, message: "User activated" };
    }),

  // ─── Product Management ──────────────────────────────────────────

  getAdminProducts: adminProcedure
    .input(
      z.object({
        status: z
          .string()
          .pipe(z.enum(productStatusEnum.enumValues))
          .optional(),
        search: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getAdminProducts(input);
    }),

  updateProductStatus: adminProcedure
    .input(
      z.object({
        productId: z.string(),
        status: z.enum(["active", "inactive"]),
      }),
    )
    .handler(async ({ input, context }) => {
      await adminUpdateProductStatus(
        input.productId,
        input.status,
        context.session.user.id,
      );
      return {
        success: true,
        message: `Product status updated to ${input.status}`,
      };
    }),

  // ─── US-6.3: Order Oversight ──────────────────────────────────────

  getAdminOrders: adminProcedure
    .input(
      z.object({
        status: z.string().pipe(z.enum(orderStatusEnum.enumValues)).optional(),
        search: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getAdminOrders(input);
    }),

  getAdminOrderDetail: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      return await getAdminOrderDetail(input.orderId);
    }),

  updateOrderStatus: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
        status: z.string().pipe(z.enum(orderStatusEnum.enumValues)),
        notes: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      await adminUpdateOrderStatus(
        input.orderId,
        input.status,
        context.session.user.id,
        input.notes,
      );
      return {
        success: true,
        message: `Order status updated to ${input.status}`,
      };
    }),

  verifyCODPayment: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      await adminVerifyCODPayment(input.orderId, context.session.user.id);
      return { success: true, message: "COD payment verified" };
    }),

  verifyDigitalPayment: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
        transactionId: z.string().min(10, "Transaction ID must be 10 digits"),
      }),
    )
    .handler(async ({ input, context }) => {
      await adminVerifyDigitalPayment(
        input.orderId,
        context.session.user.id,
        input.transactionId,
      );
      return {
        success: true,
        message: "Payment verified and order advanced to payment_confirmed",
      };
    }),

  processRefund: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
        refundTransactionId: z
          .string()
          .min(1, "Refund transaction ID is required"),
        refundPayerPhone: z.string().min(1, "Payer phone number is required"),
        reason: z.string().min(1, "Refund reason is required"),
      }),
    )
    .handler(async ({ input, context }) => {
      const result = await adminProcessRefund(
        input.orderId,
        context.session.user.id,
        input.reason,
        input.refundTransactionId,
        input.refundPayerPhone,
      );
      return {
        success: true,
        message: `Refund of ৳${result.refundAmount.toFixed(2)} processed`,
        refundAmount: result.refundAmount,
      };
    }),

  // ─── US-6.4: Category and Content Management ──────────────────────

  getAdminCategories: adminProcedure.input(z.void()).handler(async () => {
    return await getAdminCategories();
  }),

  createCategory: adminProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        slug: z.string().min(1).max(100),
        description: z.string().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
        displayOrder: z.number().optional(),
      }),
    )
    .handler(async ({ input }) => {
      return await createCategory(input);
    }),

  updateCategory: adminProcedure
    .input(
      z.object({
        categoryId: z.string(),
        name: z.string().min(1).max(100).optional(),
        slug: z.string().min(1).max(100).optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { categoryId, ...data } = input;
      return await updateCategory(categoryId, data);
    }),

  deleteCategory: adminProcedure
    .input(
      z.object({
        categoryId: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      await deleteCategory(input.categoryId);
      return { success: true, message: "Category deleted" };
    }),

  createSubcategory: adminProcedure
    .input(
      z.object({
        categoryId: z.string(),
        name: z.string().min(1).max(100),
        slug: z.string().min(1).max(100),
        description: z.string().optional(),
        displayOrder: z.number().optional(),
      }),
    )
    .handler(async ({ input }) => {
      return await createSubcategory(input);
    }),

  updateSubcategory: adminProcedure
    .input(
      z.object({
        subcategoryId: z.string(),
        name: z.string().min(1).max(100).optional(),
        slug: z.string().min(1).max(100).optional(),
        description: z.string().optional(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { subcategoryId, ...data } = input;
      return await updateSubcategory(subcategoryId, data);
    }),

  deleteSubcategory: adminProcedure
    .input(
      z.object({
        subcategoryId: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      await deleteSubcategory(input.subcategoryId);
      return { success: true, message: "Subcategory deleted" };
    }),

  getAdminBanners: adminProcedure.input(z.void()).handler(async () => {
    return await getAdminBanners();
  }),

  uploadBannerImage: adminProcedure
    .input(
      z.object({
        base64: z.string(),
        fileName: z.string(),
        contentType: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      const { base64, fileName, contentType } = input;

      if (!contentType.startsWith("image/")) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Only image files are allowed for banners",
        });
      }

      const ext = fileName.split(".").pop() || "jpg";
      const uniqueName = `banner_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const path = `banners/${uniqueName}`;

      try {
        const publicUrl = await uploadFile(
          StorageBucket.BANNER_IMG,
          path,
          base64,
          contentType,
        );
        return { url: publicUrl };
      } catch (error) {
        console.error("Banner image upload error:", error);
        throw new ORPCError("BAD_REQUEST", {
          message: `Failed to upload banner image: ${error instanceof Error ? error.message : "Unknown error"}`,
        });
      }
    }),

  createBanner: adminProcedure
    .input(
      z.object({
        title: z.string().min(1).max(200),
        subtitle: z.string().optional(),
        imageUrl: z.string().min(1),
        linkUrl: z.string().optional(),
        linkText: z.string().optional(),
        position: z.enum(["hero", "side_top", "side_bottom"]),
        displayOrder: z.number().optional(),
        startsAt: bannerDate,
        endsAt: bannerDate,
      }),
    )
    .handler(async ({ input }) => {
      rejectEndBeforeStart(input.startsAt, input.endsAt);
      return await createBanner(input);
    }),

  updateBanner: adminProcedure
    .input(
      z.object({
        bannerId: z.string(),
        title: z.string().min(1).max(200).optional(),
        subtitle: z.string().optional(),
        imageUrl: z.string().optional(),
        linkUrl: z.string().optional(),
        linkText: z.string().optional(),
        position: z.enum(["hero", "side_top", "side_bottom"]).optional(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
        startsAt: bannerDate,
        endsAt: bannerDate,
      }),
    )
    .handler(async ({ input }) => {
      const { bannerId, ...data } = input;
      rejectEndBeforeStart(data.startsAt, data.endsAt);
      return await updateBanner(bannerId, data);
    }),

  deleteBanner: adminProcedure
    .input(
      z.object({
        bannerId: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      await deleteBanner(input.bannerId);
      return { success: true, message: "Banner deleted" };
    }),

  getPlatformSettings: adminProcedure.input(z.void()).handler(async () => {
    return await getPlatformSettings();
  }),

  upsertPlatformSetting: adminProcedure
    .input(
      z.object({
        key: z.string().min(1).max(100),
        value: z.string(),
        description: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      return await upsertPlatformSetting(
        input.key,
        input.value,
        context.session.user.id,
        input.description,
      );
    }),

  // ─── US-6.5: Vendor Payout Management ──────────────────────────────

  getVendorPayoutSummary: adminProcedure
    .input(
      z.object({
        periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        status: z.enum(["pending", "paid", "all"]).default("all"),
        search: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getVendorPayoutSummary(input);
    }),

  getVendorPayoutDetail: adminProcedure
    .input(
      z.object({
        vendorId: z.string(),
        periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      }),
    )
    .handler(async ({ input }) => {
      return await getVendorPayoutDetail(
        input.vendorId,
        input.periodStart,
        input.periodEnd,
      );
    }),

  createVendorPayout: adminProcedure
    .input(
      z.object({
        vendorId: z.string(),
        periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      }),
    )
    .handler(async ({ input, context }) => {
      const payout = await createVendorPayout(
        input.vendorId,
        input.periodStart,
        input.periodEnd,
        context.session.user.id,
      );
      return { success: true, message: "Payout record created", payout };
    }),

  markPayoutAsPaid: adminProcedure
    .input(
      z.object({
        payoutId: z.string(),
        paymentReference: z.string().min(1, "Payment reference is required"),
        notes: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const payout = await markPayoutAsPaid(
        input.payoutId,
        context.session.user.id,
        input.paymentReference,
        input.notes,
      );
      return { success: true, message: "Payout marked as paid", payout };
    }),

  getVendorPayoutHistory: adminProcedure
    .input(
      z.object({
        vendorId: z.string(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getVendorPayoutHistory(
        input.vendorId,
        input.page,
        input.limit,
      );
    }),

  getAllPayouts: adminProcedure
    .input(
      z.object({
        status: z.enum(["pending", "paid"]).optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await getAllPayouts(input);
    }),

  getYearlyPayoutOverview: adminProcedure
    .input(
      z.object({
        year: z.number().min(2020).max(2100),
      }),
    )
    .handler(async ({ input }) => {
      return await getYearlyPayoutOverview(input.year);
    }),

  // ─── Today's Deals ────────────────────────────────────────────────

  getDeals: adminProcedure.handler(async () => {
    return await getAdminDeals();
  }),

  addDeal: adminProcedure
    .input(
      z.object({
        productId: z.string().min(1),
        discountPercentage: z.number().int().min(1).max(99).optional(),
        dealEndsAt: z.coerce.date(),
        displayOrder: z.number().int().min(0).default(0),
      }),
    )
    .handler(async ({ input }) => {
      return await addAdminDeal(input);
    }),

  updateDeal: adminProcedure
    .input(
      z.object({
        dealId: z.string().min(1),
        discountPercentage: z
          .number()
          .int()
          .min(1)
          .max(99)
          .nullable()
          .optional(),
        dealEndsAt: z.coerce.date().optional(),
        displayOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { dealId, ...data } = input;
      return await updateAdminDeal(dealId, data);
    }),

  removeDeal: adminProcedure
    .input(z.object({ dealId: z.string().min(1) }))
    .handler(async ({ input }) => {
      await removeAdminDeal(input.dealId);
      return { success: true };
    }),

  searchProducts: adminProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().min(1).max(50).default(20),
      }),
    )
    .handler(async ({ input }) => {
      return await searchActiveProducts(input.query, input.limit);
    }),
};
