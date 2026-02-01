import { db, getUserByEmail, eq, and, gt } from "@GhorBazar/db";
import { user, verification, account } from "@GhorBazar/db/schema/auth";
import { z } from "zod";
import { publicProcedure } from "../index";
import { ORPCError } from "@orpc/server";
import {
  generateOTP,
  sendVerificationOTP,
  sendPasswordResetOTP,
} from "@GhorBazar/auth/email-service";
import bcrypt from "bcryptjs";

// Simple in-memory rate limiting
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
setInterval(
  () => {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
      if (now > entry.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  },
  5 * 60 * 1000,
);

function checkRateLimit(
  email: string,
  maxAttempts = 5,
  windowMs = 15 * 60 * 1000,
) {
  const now = Date.now();
  const entry = rateLimitStore.get(email);

  if (!entry || now > entry.resetTime) {
    // Create new entry or reset expired one
    rateLimitStore.set(email, {
      count: 1,
      resetTime: now + windowMs,
    });
    return true;
  }

  if (entry.count >= maxAttempts) {
    const remainingTime = Math.ceil((entry.resetTime - now) / 1000 / 60);
    throw new ORPCError("TOO_MANY_REQUESTS", {
      message: `Too many attempts. Please try again in ${remainingTime} minute${remainingTime > 1 ? "s" : ""}.`,
    });
  }

  entry.count++;
  return true;
}

export const authOtpRouter = {
  // Send email verification OTP
  sendVerificationOTP: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
      }),
    )
    .handler(async ({ input }) => {
      // Rate limiting: 5 attempts per 15 minutes
      checkRateLimit(`verify:${input.email}`, 5, 15 * 60 * 1000);

      // Check if user exists
      const existingUser = await getUserByEmail(input.email);

      if (!existingUser) {
        throw new ORPCError("NOT_FOUND", {
          message: "User not found",
        });
      }

      if (existingUser.emailVerified) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Email already verified",
        });
      }

      // Generate OTP
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Delete any existing OTPs for this email to prevent verification with old OTPs
      await db
        .delete(verification)
        .where(
          and(
            eq(verification.identifier, input.email),
            eq(verification.type, "email_verification"),
          ),
        );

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

      return {
        success: true,
        message: "Verification OTP sent to your email",
      };
    }),

  // Verify email with OTP
  verifyEmail: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        otp: z.string().length(6),
      }),
    )
    .handler(async ({ input }) => {
      // Rate limiting: 5 verification attempts per 15 minutes
      checkRateLimit(`verify-attempt:${input.email}`, 5, 15 * 60 * 1000);

      // Find valid OTP
      const [otpRecord] = await db
        .select()
        .from(verification)
        .where(
          and(
            eq(verification.identifier, input.email),
            eq(verification.value, input.otp),
            eq(verification.type, "email_verification"),
            gt(verification.expiresAt, new Date()),
          ),
        )
        .limit(1);

      if (!otpRecord) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "Invalid or expired OTP. Please check your code and try again.",
        });
      }

      // Update user email verified status
      await db
        .update(user)
        .set({ emailVerified: true })
        .where(eq(user.email, input.email));

      // Delete used OTP
      await db.delete(verification).where(eq(verification.id, otpRecord.id));

      return {
        success: true,
        message: "Email verified successfully",
      };
    }),

  // Send password reset OTP
  sendPasswordResetOTP: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
      }),
    )
    .handler(async ({ input }) => {
      // Rate limiting: 5 attempts per 15 minutes
      checkRateLimit(`reset:${input.email}`, 5, 15 * 60 * 1000);

      // Check if user exists
      const existingUser = await getUserByEmail(input.email);

      if (!existingUser) {
        // Don't reveal if user exists or not for security
        return {
          success: true,
          message: "If the email exists, a password reset OTP has been sent",
        };
      }

      // Generate OTP
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Delete any existing password reset OTPs for this email to prevent reset with old OTPs
      await db
        .delete(verification)
        .where(
          and(
            eq(verification.identifier, input.email),
            eq(verification.type, "password_reset"),
          ),
        );

      // Store OTP in verification table
      await db.insert(verification).values({
        id: crypto.randomUUID(),
        identifier: input.email,
        value: otp,
        expiresAt,
        type: "password_reset",
      });

      // Send OTP email
      await sendPasswordResetOTP(input.email, otp);

      return {
        success: true,
        message: "If the email exists, a password reset OTP has been sent",
      };
    }),

  // Verify password reset OTP and reset password
  resetPassword: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        otp: z.string().length(6),
        newPassword: z.string().min(8),
      }),
    )
    .handler(async ({ input }) => {
      // Rate limiting: 5 reset attempts per 15 minutes
      checkRateLimit(`reset-attempt:${input.email}`, 5, 15 * 60 * 1000);

      // Find valid OTP
      const [otpRecord] = await db
        .select()
        .from(verification)
        .where(
          and(
            eq(verification.identifier, input.email),
            eq(verification.value, input.otp),
            eq(verification.type, "password_reset"),
            gt(verification.expiresAt, new Date()),
          ),
        )
        .limit(1);

      if (!otpRecord) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "Invalid or expired OTP. Please check your code and try again.",
        });
      }

      // Check if user exists
      const existingUser = await getUserByEmail(input.email);

      if (!existingUser) {
        throw new ORPCError("NOT_FOUND", {
          message: "User not found",
        });
      }

      // Hash the new password using bcrypt (compatible with better-auth)
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // Update password in the account table (Better Auth stores credentials there)
      // The credential provider uses providerId = "credential" and accountId = email
      await db
        .update(account)
        .set({ password: hashedPassword })
        .where(
          and(
            eq(account.userId, existingUser.id),
            eq(account.providerId, "credential"),
          ),
        );

      // Delete used OTP
      await db.delete(verification).where(eq(verification.id, otpRecord.id));

      return {
        success: true,
        message: "Password reset successfully",
      };
    }),
};
