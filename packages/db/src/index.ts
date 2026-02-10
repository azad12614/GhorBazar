import { env } from "@GhorBazar/env/server";
import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema";

export const db = drizzle(env.DATABASE_URL, { schema });

// Export commonly used drizzle-orm operators from the correct subpath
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

// Export cart helper functions
export * from "./functions/cart";

// Export order helper functions
export * from "./functions/order";

// Export payment helper functions
export * from "./functions/payment";

// Export wishlist helper functions
export * from "./functions/wishlist";

// Export notification helper functions
export * from "./functions/notification";

// Export review helper functions
export * from "./functions/review";

// Export admin helper functions
export * from "./functions/admin";

// Export payout helper functions
export * from "./functions/payout";
