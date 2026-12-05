import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../index";
import { limitEmailRequests } from "../rate-limit";
import * as buyerFunctions from "@GhorBazar/db";
import {
  auth,
  uploadFile,
  deleteFile,
  generateFilePath,
  StorageBucket,
} from "@GhorBazar/auth";
import {
  generateOTP,
  sendVerificationOTP,
} from "@GhorBazar/auth/email-service";
import { db } from "@GhorBazar/db";
import { verification } from "@GhorBazar/db/schema/auth";
import { ORPCError } from "@orpc/server";
import { getUserByEmail } from "@GhorBazar/db";

// Profile update schema - email is not editable
export const updateProfileSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  phoneNumber: z
    .string()
    .regex(
      /^(\+?880|0)?1[3-9]\d{8}$/,
      "Invalid Bangladesh phone number (e.g., 01712345678 or +8801712345678)",
    )
    .optional()
    .or(z.literal("")),
  dateOfBirth: z.string().datetime().optional(),
  profilePicture: z
    .string()
    .refine(
      (val) => {
        if (!val || val === "") return true;
        // Accept data URIs (base64) or valid URLs
        return val.startsWith("data:") || /^https?:\/\/.+/.test(val);
      },
      { message: "Invalid image format (must be URL or data URI)" },
    )
    .optional()
    .or(z.literal("")),
});

// Password change schema
export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Current password is required" })
      .min(8, "Password must be at least 8 characters"),
    newPassword: z
      .string({ error: "New password is required" })
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be less than 100 characters"),
    confirmPassword: z.string({ error: "Please confirm your password" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

// Address schemas
export const createAddressSchema = z.object({
  label: z
    .string({ error: "Address label is required" })
    .min(1, "Label is required")
    .max(50, "Label must be less than 50 characters")
    .trim(),
  fullName: z
    .string({ error: "Full name is required" })
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be less than 100 characters")
    .trim(),
  phoneNumber: z
    .string({ error: "Phone number is required" })
    .regex(
      /^01[3-9]\d{8}$/,
      "Invalid Bangladesh phone number (e.g., 01712345678)",
    ),
  addressLine1: z
    .string({ error: "Address is required" })
    .min(5, "Address must be at least 5 characters")
    .max(200, "Address must be less than 200 characters")
    .trim(),
  addressLine2: z
    .string()
    .max(200, "Address must be less than 200 characters")
    .optional()
    .or(z.literal("")),
  city: z
    .string({ error: "City is required" })
    .min(2, "City is required")
    .max(100, "City must be less than 100 characters")
    .trim(),
  district: z
    .string({ error: "District is required" })
    .min(2, "District is required"),
  postalCode: z
    .string()
    .regex(/^\d{4}$/, "Postal code must be 4 digits")
    .optional()
    .or(z.literal("")),
  isDefault: z.boolean().default(false),
});

export const updateAddressSchema = z.object({
  addressId: z.string(),
  label: z.string().min(1, "Label is required").optional(),
  fullName: z.string().min(2, "Full name is required").optional(),
  phoneNumber: z
    .string()
    .regex(/^01[3-9]\d{8}$/, "Invalid Bangladesh phone number")
    .optional(),
  addressLine1: z.string().min(5, "Address is required").optional(),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required").optional(),
  district: z.string().min(2, "District is required").optional(),
  postalCode: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export const deleteAddressSchema = z.object({
  addressId: z.string(),
});

export const setDefaultAddressSchema = z.object({
  addressId: z.string(),
});

export const buyerRouter = {
  // Buyer registration endpoint (public)
  registerBuyer: publicProcedure
    .use(limitEmailRequests)
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(2),
      }),
    )
    .handler(async ({ input }) => {
      try {
        console.log("Buyer registration started for email:", input.email);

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
        console.log("Buyer created successfully with ID:", userId);

        // 2. Create buyer profile automatically
        try {
          await buyerFunctions.createBuyerProfile({ userId });
          console.log("✅ Buyer profile created successfully");
        } catch (profileError) {
          console.error("⚠️ Failed to create buyer profile:", profileError);
          // Continue - profile can be created later via updateBuyerProfile
        }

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
          // Buyer account is created, they can verify later
        }

        return { success: true, userId };
      } catch (error) {
        console.error("Buyer registration error:", error);
        // Handle errors
        if (error instanceof ORPCError) {
          throw error;
        }
        if (error instanceof Error) {
          throw new ORPCError("BAD_REQUEST", {
            message: error.message,
          });
        }
        throw new ORPCError("INTERNAL_SERVER_ERROR");
      }
    }),

  // Get buyer profile
  getProfile: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session.user.id;
    const profile = await buyerFunctions.getBuyerProfile(userId);
    return profile;
  }),

  // Update profile
  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;

      // Prepare update data with proper type safety
      const updateData: {
        name?: string;
        phoneNumber?: string;
        dateOfBirth?: Date;
        profilePicture?: string | null;
      } = {
        name: input.name,
      };

      if (input.phoneNumber && input.phoneNumber !== "") {
        // Normalize phone number to 01XXXXXXXXX format
        let normalizedPhone = input.phoneNumber.replace(/\s+/g, ""); // Remove spaces
        if (normalizedPhone.startsWith("+880")) {
          normalizedPhone = "0" + normalizedPhone.substring(4);
        } else if (normalizedPhone.startsWith("880")) {
          normalizedPhone = "0" + normalizedPhone.substring(3);
        }
        updateData.phoneNumber = normalizedPhone;
      }

      if (input.dateOfBirth) {
        updateData.dateOfBirth = new Date(input.dateOfBirth);
      }

      // Handle profile picture updates
      if (input.profilePicture !== undefined) {
        // Get current profile to check for old profile picture
        const currentProfile = await buyerFunctions.getBuyerProfile(userId);
        const oldProfilePicture = currentProfile?.image;

        // Helper function to extract file path from S3 URL
        const extractS3Path = (url: string): string | null => {
          try {
            // Match pattern: .../storage/v1/object/public/User_Profile/{path}
            const regex = /\/storage\/v1\/object\/public\/User_Profile\/(.+)$/;
            const match = regex.exec(url);
            // The stored URL is user-controlled. Only ever delete the caller's own files.
            const path = match?.[1];
            return path?.startsWith(`${userId}/`) && !path.includes("..")
              ? path
              : null;
          } catch {
            return null;
          }
        };

        // If empty string, user wants to remove the profile picture
        if (input.profilePicture === "") {
          // Delete old picture from storage if it exists
          if (oldProfilePicture) {
            const oldPath = extractS3Path(oldProfilePicture);
            if (oldPath) {
              try {
                await deleteFile(StorageBucket.USER_PROFILE, oldPath);
                console.log(`[Profile Update] Deleted old picture: ${oldPath}`);
              } catch (error) {
                console.error("Failed to delete old profile picture:", error);
                // Continue anyway - don't fail the update
              }
            }
          }
          updateData.profilePicture = null as any; // Set to null to remove from DB
        }
        // If it's a new base64 image, upload it
        else if (input.profilePicture.startsWith("data:")) {
          try {
            // Extract content type from data URI (e.g., "data:image/png;base64,...")
            const regex = /^data:(.+?);base64,/;
            const matches = regex.exec(input.profilePicture);
            const contentType = matches?.[1] || "image/jpeg";

            // Validate image type
            if (!contentType.startsWith("image/")) {
              throw new ORPCError("BAD_REQUEST", {
                message: "Profile picture must be an image",
              });
            }

            // Delete old picture from storage before uploading new one
            if (oldProfilePicture) {
              const oldPath = extractS3Path(oldProfilePicture);
              if (oldPath) {
                try {
                  await deleteFile(StorageBucket.USER_PROFILE, oldPath);
                  console.log(
                    `[Profile Update] Deleted old picture: ${oldPath}`,
                  );
                } catch (error) {
                  console.error("Failed to delete old profile picture:", error);
                  // Continue anyway - upload new picture
                }
              }
            }

            // Generate unique file path
            const filePath = generateFilePath(
              userId,
              `profile-${Date.now()}.${contentType.split("/")[1]}`,
            );

            // Upload to S3
            const publicUrl = await uploadFile(
              StorageBucket.USER_PROFILE,
              filePath,
              input.profilePicture,
              contentType,
            );

            // Save the S3 public URL instead of base64
            updateData.profilePicture = publicUrl;
          } catch (error) {
            console.error("Profile picture upload error:", error);
            throw new ORPCError("INTERNAL_SERVER_ERROR", {
              message: `Failed to upload profile picture: ${
                error instanceof Error ? error.message : "Unknown error"
              }`,
            });
          }
        } else if (
          input.profilePicture === oldProfilePicture ||
          input.profilePicture === currentProfile?.buyerProfile?.profilePicture
        ) {
          // Unchanged picture sent back by the form
          updateData.profilePicture = input.profilePicture;
        } else {
          throw new ORPCError("BAD_REQUEST", {
            message: "Upload the picture instead of sending a link",
          });
        }
      }

      await buyerFunctions.updateBuyerProfile(userId, updateData);
      return { success: true, message: "Profile updated successfully" };
    }),

  // Change password
  changePassword: protectedProcedure.input(changePasswordSchema).handler(() => {
    // This will be implemented with Better Auth's password change functionality
    // For now, returning success - needs Better Auth integration
    return {
      success: true,
      message: "Password changed successfully",
    };
  }),

  // Address management
  addresses: {
    create: protectedProcedure
      .input(createAddressSchema)
      .handler(async ({ input, context }) => {
        const userId = context.session.user.id;
        const address = (await buyerFunctions.createBuyerAddress(
          userId,
          input,
        )) as Record<string, unknown>;
        return address;
      }),

    update: protectedProcedure
      .input(updateAddressSchema)
      .handler(async ({ input, context }) => {
        const { addressId, ...data } = input;
        const userId = context.session.user.id;
        const address = await buyerFunctions.updateBuyerAddress(
          userId,
          addressId,
          data,
        );
        return address;
      }),

    delete: protectedProcedure
      .input(deleteAddressSchema)
      .handler(async ({ input, context }) => {
        const userId = context.session.user.id;
        await buyerFunctions.deleteBuyerAddress(userId, input.addressId);
        return { success: true };
      }),

    setDefault: protectedProcedure
      .input(setDefaultAddressSchema)
      .handler(async ({ input, context }) => {
        const userId = context.session.user.id;
        await buyerFunctions.setDefaultAddress(userId, input.addressId);
        return { success: true };
      }),
  },
};
