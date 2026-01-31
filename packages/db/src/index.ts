import { env } from "@GhorBazar/env/server";
import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema";

 
export const db = drizzle(env.DATABASE_URL, { schema });

// Export commonly used drizzle-orm operators
// @ts-expect-error - drizzle-orm types have compatibility issues with strict TypeScript
export { eq, and, or, gt, gte, lt, lte, isNull, isNotNull } from "drizzle-orm";

// Export vendor helper functions
export * from "./functions/vendor";

// Export vendor document helper functions
export * from "./functions/vendor-document";

// Export buyer helper functions
export * from "./functions/buyer";

// Export user helper functions
export * from "./functions/user";

// Export product helper functions
export * from "./functions/product";
