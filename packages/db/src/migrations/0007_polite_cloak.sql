ALTER TABLE "product" ADD COLUMN "rating" numeric(3, 2) DEFAULT 0.00;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "review_count" integer DEFAULT 0 NOT NULL;