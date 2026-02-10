CREATE TYPE "public"."otp_type" AS ENUM('email_verification', 'password_reset');--> statement-breakpoint
ALTER TABLE "verification" ADD COLUMN "type" "otp_type";