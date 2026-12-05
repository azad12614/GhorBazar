import { z } from "zod";

// Must match the unit types the API accepts. The type check fails if they drift.
export const unitTypeSchema = z.enum([
  "piece",
  "bag",
  "kg",
  "gram",
  "ton",
  "sqft",
  "cft",
  "meter",
  "liter",
  "gallon",
]);

export type UnitType = z.infer<typeof unitTypeSchema>;
