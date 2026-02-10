import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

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

export const Route = createFileRoute("/products/")({
  validateSearch: productsSearchSchema,
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/products/all",
      search,
    });
  },
});
