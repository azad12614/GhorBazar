CREATE TYPE "public"."banner_position" AS ENUM('hero', 'side_top', 'side_bottom');--> statement-breakpoint
CREATE TYPE "public"."section_type" AS ENUM('featured', 'popular', 'deal');--> statement-breakpoint
CREATE TABLE "banner" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"subtitle" text,
	"image_url" text NOT NULL,
	"link_url" text,
	"link_text" text,
	"position" "banner_position" NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"starts_at" timestamp,
	"ends_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "banner" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "featured_product" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"section_type" "section_type" NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"discount_percentage" integer,
	"deal_ends_at" timestamp,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "featured_product" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "featured_product" ADD CONSTRAINT "featured_product_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "banner_position_idx" ON "banner" USING btree ("position");--> statement-breakpoint
CREATE INDEX "banner_isActive_idx" ON "banner" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "banner_displayOrder_idx" ON "banner" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "banner_startsAt_idx" ON "banner" USING btree ("starts_at");--> statement-breakpoint
CREATE INDEX "banner_endsAt_idx" ON "banner" USING btree ("ends_at");--> statement-breakpoint
CREATE INDEX "featured_product_productId_idx" ON "featured_product" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "featured_product_sectionType_idx" ON "featured_product" USING btree ("section_type");--> statement-breakpoint
CREATE INDEX "featured_product_isActive_idx" ON "featured_product" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "featured_product_displayOrder_idx" ON "featured_product" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "featured_product_dealEndsAt_idx" ON "featured_product" USING btree ("deal_ends_at");