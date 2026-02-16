import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AllProductsPage } from "@/components/homepage/all-products-page";

// Validation schema for search params
const productsSearchSchema = z.object({
  page: z.coerce.number().int().positive().catch(1),
  limit: z.coerce.number().int().min(1).max(100).catch(20),
  sortBy: z.enum(["price", "createdAt", "popularity"]).catch("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).catch("desc"),
  categoryId: z.string().optional(),
  subcategoryId: z.string().optional(),
  priceMin: z.coerce.number().min(0).optional(),
  priceMax: z.coerce.number().min(0).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  freeShipping: z.coerce.boolean().optional(),
  inStock: z.coerce.boolean().optional(),
  onSale: z.coerce.boolean().optional(),
  search: z.string().optional(),
  brand: z.string().optional(),
});

export const Route = createFileRoute("/products/all")({
  validateSearch: productsSearchSchema,
  head: () => ({
    meta: [
      {
        title: "All Building Materials & Products | GhorBazar",
      },
      {
        name: "description",
        content:
          "Browse our complete collection of building materials. Shop cement, bricks, steel, paint, tiles & more from verified vendors. Free shipping on ৳5000+.",
      },
      {
        name: "keywords",
        content:
          "building materials, construction products, cement, bricks, steel, paint, tiles, buy online, Bangladesh",
      },
      // Open Graph
      {
        property: "og:title",
        content: "All Building Materials & Products | GhorBazar",
      },
      {
        property: "og:description",
        content:
          "Browse our complete collection of building materials. Shop cement, bricks, steel, paint, tiles & more from verified vendors.",
      },
      {
        property: "og:type",
        content: "website",
      },
      // Twitter Card
      {
        name: "twitter:card",
        content: "summary",
      },
      {
        name: "twitter:title",
        content: "All Building Materials & Products | GhorBazar",
      },
      {
        name: "twitter:description",
        content:
          "Browse building materials from verified vendors. Free shipping available.",
      },
    ],
  }),
  component: AllProductsPage,
});
