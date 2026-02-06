CREATE TYPE "public"."user_role" AS ENUM('buyer', 'vendor');--> statement-breakpoint
CREATE TABLE "vendor_profile" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"business_name" text NOT NULL,
	"contact_phone" text NOT NULL,
	"contact_address" text,
	"verification_status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vendor_profile_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" "user_role" DEFAULT 'buyer' NOT NULL;--> statement-breakpoint
ALTER TABLE "vendor_profile" ADD CONSTRAINT "vendor_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vendor_profile_userId_idx" ON "vendor_profile" USING btree ("user_id");