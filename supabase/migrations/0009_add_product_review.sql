-- Migration: Add Product Review Table for US-9.1
-- Date: 2026-02-07
-- Description: Creates product_review table with simplified schema (no images, no moderation)

-- Create product_review table
CREATE TABLE IF NOT EXISTS "product_review" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"user_id" text NOT NULL,
	"order_id" text NOT NULL,
	"order_item_id" text NOT NULL,
	"rating" integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
	"review_text" text,
	"is_verified_purchase" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE "product_review" ENABLE ROW LEVEL SECURITY;

-- Add Foreign Key Constraints
ALTER TABLE "product_review" 
  ADD CONSTRAINT "product_review_product_id_product_id_fk" 
  FOREIGN KEY ("product_id") 
  REFERENCES "public"."product"("id") 
  ON DELETE cascade 
  ON UPDATE no action;

ALTER TABLE "product_review" 
  ADD CONSTRAINT "product_review_user_id_user_id_fk" 
  FOREIGN KEY ("user_id") 
  REFERENCES "public"."user"("id") 
  ON DELETE cascade 
  ON UPDATE no action;

ALTER TABLE "product_review" 
  ADD CONSTRAINT "product_review_order_id_order_id_fk" 
  FOREIGN KEY ("order_id") 
  REFERENCES "public"."order"("id") 
  ON DELETE restrict 
  ON UPDATE no action;

ALTER TABLE "product_review" 
  ADD CONSTRAINT "product_review_order_item_id_order_item_id_fk" 
  FOREIGN KEY ("order_item_id") 
  REFERENCES "public"."order_item"("id") 
  ON DELETE restrict 
  ON UPDATE no action;

-- Create Indexes for Performance
CREATE INDEX "product_review_productId_idx" ON "product_review" USING btree ("product_id");
CREATE INDEX "product_review_userId_idx" ON "product_review" USING btree ("user_id");
CREATE INDEX "product_review_orderId_idx" ON "product_review" USING btree ("order_id");
CREATE INDEX "product_review_rating_idx" ON "product_review" USING btree ("rating");
CREATE INDEX "product_review_createdAt_idx" ON "product_review" USING btree ("created_at");

-- Create Unique Index to prevent duplicate reviews per order item
CREATE UNIQUE INDEX "product_review_unique_idx" 
  ON "product_review" 
  USING btree ("user_id", "product_id", "order_item_id");

-- Add RLS Policies
-- Users can read all reviews (public)
CREATE POLICY "Anyone can view reviews"
  ON "product_review"
  FOR SELECT
  USING (true);

-- Users can insert their own reviews
CREATE POLICY "Users can create their own reviews"
  ON "product_review"
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

-- Users can update their own reviews (within 30 days handled by app logic)
CREATE POLICY "Users can update their own reviews"
  ON "product_review"
  FOR UPDATE
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

-- Users can delete their own reviews
CREATE POLICY "Users can delete their own reviews"
  ON "product_review"
  FOR DELETE
  USING (auth.uid()::text = user_id);

-- Comment on table
COMMENT ON TABLE "product_review" IS 'Stores product reviews from verified buyers. Part of Epic 9: Review & Rating System (US-9.1)';
COMMENT ON COLUMN "product_review"."rating" IS 'Star rating from 1 to 5, required field';
COMMENT ON COLUMN "product_review"."review_text" IS 'Optional written review text';
COMMENT ON COLUMN "product_review"."is_verified_purchase" IS 'Always true for reviews created through verified order flow';
