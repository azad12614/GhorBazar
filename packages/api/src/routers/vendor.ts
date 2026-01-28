/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unused-vars */
import { ORPCError } from "@orpc/server";
import { z } from "zod";
import {
  createVendorWithProfile,
  getUserWithVendorProfile,
  getUserByEmail,
  createVendorDocument,
  getVendorDocumentsWithProfile,
  getVendorProfileIdByUserId,
  updateVendorDocument,
  deleteVendorDocument,
  updateVendorVerificationStatus,
} from "@GhorBazar/db";
import { auth, uploadFile, generateFilePath } from "@GhorBazar/auth";
import {
  generateOTP,
  sendVerificationOTP,
} from "@GhorBazar/auth/email-service";
import { db } from "@GhorBazar/db";
import { verification } from "@GhorBazar/db/schema/auth";

import { protectedProcedure, publicProcedure } from "../index";

export const vendorRouter = {
  // Vendor registration endpoint (public)
  registerVendor: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(2),
        businessName: z.string().min(2),
        contactPhone: z.string().regex(/^\+?[\d\s\-()]+$/),
        contactAddress: z.string().optional(),
      }),
    )
    .handler(async ({ input }) => {
      try {
        console.log("Vendor registration started for email:", input.email);

        // Check if email already exists
        const existingUser = await getUserByEmail(input.email);

        if (existingUser) {
          throw new Error(
            `An account with email ${input.email} already exists. Each email can only be registered once. Please use a different email or sign in with your existing account.`,
          );
        }

        // 1. Create user account via Better Auth's internal API
        const result = await auth.api.signUpEmail({
          body: {
            email: input.email,
            password: input.password,
            name: input.name,
          },
        });

        if (!result?.user?.id) {
          console.error("Better Auth signup failed: No user returned");
          throw new ORPCError("BAD_REQUEST");
        }

        const userId = result.user.id;
        console.log("User created successfully with ID:", userId);

        // 2. Update user role to vendor and create vendor profile
        await createVendorWithProfile({
          userId,
          businessName: input.businessName,
          contactPhone: input.contactPhone,
          contactAddress: input.contactAddress,
        });

        console.log("Vendor profile created successfully");

        // 3. Send verification OTP email
        try {
          const otp = generateOTP();
          const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

          // Store OTP in verification table
          await db.insert(verification).values({
            id: crypto.randomUUID(),
            identifier: input.email,
            value: otp,
            expiresAt,
            type: "email_verification",
          });

          // Send OTP email
          await sendVerificationOTP(input.email, otp);
          console.log("✅ Verification OTP sent to:", input.email);
        } catch (emailError) {
          // Log error but don't fail registration
          console.error("⚠️ Failed to send verification email:", emailError);
          // Vendor account is created, they can verify later
        }

        return { success: true, userId };
      } catch (error) {
        console.error("Vendor registration error:", error);
        // Handle errors
        if (error instanceof ORPCError) {
          throw error;
        }
        console.error(
          "Vendor registration failed:",
          error instanceof Error ? error.message : error,
        );
        throw new ORPCError("INTERNAL_SERVER_ERROR");
      }
    }),

  // Complete onboarding after OAuth (protected)
  completeOnboarding: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        businessName: z.string().min(2),
        contactPhone: z.string().regex(/^\+?[\d\s\-()]+$/),
        contactAddress: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        console.log("Completing vendor onboarding for user:", input.userId);

        // Ensure user is completing their own profile
        if (context.session?.user?.id !== input.userId) {
          throw new ORPCError("FORBIDDEN");
        }

        // Update user role to vendor and create vendor profile
        await createVendorWithProfile({
          userId: input.userId,
          businessName: input.businessName,
          contactPhone: input.contactPhone,
          contactAddress: input.contactAddress,
        });

        console.log("Vendor onboarding completed successfully");
        return { success: true };
      } catch (error) {
        console.error("Vendor onboarding error:", error);
        if (error instanceof ORPCError) {
          throw error;
        }
        console.error(
          "Vendor onboarding failed:",
          error instanceof Error ? error.message : error,
        );
        throw new ORPCError("INTERNAL_SERVER_ERROR");
      }
    }),

  // Get vendor profile (protected)
  getProfile: protectedProcedure.handler(async ({ context }) => {
    const userRole = context.session?.user?.role;
    if (userRole !== "vendor") {
      throw new ORPCError("FORBIDDEN");
    }

    const userData = await getUserWithVendorProfile(context.session.user.id);
    return userData?.vendorProfile ?? null;
  }),

  // Upload vendor document (protected)
  uploadDocument: protectedProcedure
    .input(
      z.object({
        documentType: z.enum(["trade_license", "nid", "tax_certificate"]),
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        contentType: z.string(),
        documentNumber: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      const vendorProfileId = await getVendorProfileIdByUserId(
        context.session.user.id,
      );
      if (!vendorProfileId) {
        throw new ORPCError("NOT_FOUND");
      }

      try {
        // Validate file format
        const validImageTypes = [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
        ];
        const validDocTypes = ["application/pdf"];
        const validTypes = [...validImageTypes, ...validDocTypes];

        console.log("Upload validation - contentType:", input.contentType);
        console.log("Upload validation - fileName:", input.fileName);
        console.log("Upload validation - documentType:", input.documentType);
        console.log(
          "Upload validation - documentNumber:",
          input.documentNumber,
        );

        if (!validTypes.includes(input.contentType)) {
          console.error("Invalid content type:", input.contentType);
          throw new ORPCError("BAD_REQUEST", {
            message: `Invalid file type: ${input.contentType}. Only images (JPEG, PNG, WebP) and PDF files are allowed.`,
          });
        }

        // Upload file to Supabase Storage (using vendor-documents subfolder)
        const filePath = generateFilePath(
          context.session.user.id,
          input.fileName,
        );
        const publicUrl = await uploadFile(
          "GhorBazar_User",
          `vendor-documents/${filePath}`,
          input.fileData,
          input.contentType,
        );

        // Save document record to database with pending status
        // Documents will be reviewed and approved by admin
        await createVendorDocument({
          vendorProfileId,
          documentType: input.documentType,
          documentUrl: publicUrl,
          documentNumber: input.documentNumber,
          autoApprove: false, // Requires admin approval
        });

        // Vendor profile remains in "pending" status until admin approves

        return { success: true, documentUrl: publicUrl };
      } catch (error) {
        console.error("Document upload error:", error);
        if (error instanceof ORPCError) {
          throw error;
        }
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        console.error("Upload failed with message:", errorMessage);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: `Document upload failed: ${errorMessage}`,
        });
      }
    }),

  // Get vendor documents (protected)
  getDocuments: protectedProcedure.handler(async ({ context }) => {
    const userRole = context.session?.user?.role;
    if (userRole !== "vendor") {
      throw new ORPCError("FORBIDDEN");
    }

    return await getVendorDocumentsWithProfile(context.session.user.id);
  }),

  // Update vendor document (protected)
  updateDocument: protectedProcedure
    .input(
      z.object({
        documentId: z.string(),
        documentUrl: z.string().url(),
        documentNumber: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      await updateVendorDocument(input.documentId, {
        documentUrl: input.documentUrl,
        documentNumber: input.documentNumber,
      });

      return { success: true };
    }),

  // Delete vendor document (protected)
  deleteDocument: protectedProcedure
    .input(z.object({ documentId: z.string() }))
    .handler(async ({ input, context }) => {
      const userRole = context.session?.user?.role;
      if (userRole !== "vendor") {
        throw new ORPCError("FORBIDDEN");
      }

      await deleteVendorDocument(input.documentId);

      return { success: true };
    }),
};
