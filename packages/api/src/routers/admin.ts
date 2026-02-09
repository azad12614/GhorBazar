import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { db, eq } from "@GhorBazar/db";
import { adminRequest, adminActivityLog } from "@GhorBazar/db/schema/admin";
import { user } from "@GhorBazar/db/schema/auth";
import { protectedProcedure, o } from "../index";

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

export const adminRouter = {
  /**
   * User requests admin access
   * Must be authenticated, cannot already have a request
   */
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
      const userId = context.session.user.id!;

      // Check if user already has an admin request
      const existingRequest = await db.query.adminRequest.findFirst({
        where: eq(adminRequest.userId, userId),
      });

      if (existingRequest) {
        // Return different messages based on status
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

      // Create new admin request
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

  /**
   * Get current user's admin request status
   */
  getMyAdminRequest: protectedProcedure
    .input(z.void())
    .handler(async ({ context }) => {
      const userId = context.session.user.id!;

      const request = await db.query.adminRequest.findFirst({
        where: eq(adminRequest.userId, userId),
        with: {
          reviewer: {
            columns: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return request || null;
    }),

  /**
   * Get all admin requests with optional status filter
   * Admin-only
   */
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
            : eq(
                adminRequest.status,
                input.status as "pending" | "approved" | "rejected",
              ),
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              email: true,
              role: true,
              createdAt: true,
            },
          },
          reviewer: {
            columns: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return requests;
    }),

  /**
   * Approve admin request and promote user to admin
   * Admin-only
   */
  approveAdminRequest: adminProcedure
    .input(
      z.object({
        requestId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const adminId = context.session.user.id!;

      // Get the request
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

      // Update request status
      await db
        .update(adminRequest)
        .set({
          status: "approved",
          reviewedBy: adminId,
          reviewedAt: new Date(),
        })
        .where(eq(adminRequest.id, input.requestId));

      // Promote user to admin role
      await db
        .update(user)
        .set({
          role: "admin",
        })
        .where(eq(user.id, request.userId));

      // Log admin action
      await db.insert(adminActivityLog).values({
        id: crypto.randomUUID(),
        adminId,
        actionType: "user_activate", // Using closest available action type
        targetUserId: request.userId,
        description: `Approved admin request and promoted user to admin`,
      });

      return {
        success: true,
        message: "Admin request approved and user promoted to admin",
      };
    }),

  /**
   * Reject admin request with reason
   * Admin-only
   */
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
      const adminId = context.session.user.id!;

      // Get the request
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

      // Update request status
      await db
        .update(adminRequest)
        .set({
          status: "rejected",
          reviewedBy: adminId,
          reviewedAt: new Date(),
          rejectionReason: input.reason,
        })
        .where(eq(adminRequest.id, input.requestId));

      // Log admin action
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

  /**
   * Get list of all admin users
   * Admin-only
   */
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
};
