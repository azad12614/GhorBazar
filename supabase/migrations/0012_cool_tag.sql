CREATE TYPE "public"."payout_status" AS ENUM('pending', 'paid');--> statement-breakpoint
CREATE TABLE "vendor_payout" (
	"id" text PRIMARY KEY NOT NULL,
	"vendor_id" text NOT NULL,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"total_sales" numeric(12, 2) DEFAULT '0' NOT NULL,
	"commission_rate" numeric(5, 2) DEFAULT '5.00' NOT NULL,
	"commission_amount" numeric(12, 2) DEFAULT '0' NOT NULL,
	"net_payout" numeric(12, 2) DEFAULT '0' NOT NULL,
	"order_count" text DEFAULT '0' NOT NULL,
	"status" "payout_status" DEFAULT 'pending' NOT NULL,
	"paid_at" timestamp,
	"paid_by" text,
	"payment_reference" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vendor_payout" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "vendor_payout" ADD CONSTRAINT "vendor_payout_vendor_id_user_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_payout" ADD CONSTRAINT "vendor_payout_paid_by_user_id_fk" FOREIGN KEY ("paid_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vendor_payout_vendorId_idx" ON "vendor_payout" USING btree ("vendor_id");--> statement-breakpoint
CREATE INDEX "vendor_payout_status_idx" ON "vendor_payout" USING btree ("status");--> statement-breakpoint
CREATE INDEX "vendor_payout_period_idx" ON "vendor_payout" USING btree ("period_start","period_end");