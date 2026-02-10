import type { RouterClient } from "@orpc/server";

import { protectedProcedure, publicProcedure } from "../index";
import { vendorRouter } from "./vendor";
import { buyerRouter } from "./buyer";
import { authOtpRouter } from "./auth-otp";
import { productRouter } from "./product";
import { homepageRouter } from "./homepage";
import { cartRouter } from "./cart";
import { orderRouter } from "./order";
import { wishlistRouter } from "./wishlist";
import { reviewRouter } from "./review";
import { adminRouter } from "./admin";

export const appRouter = {
  healthCheck: publicProcedure.handler(() => {
    return "OK";
  }),
  privateData: protectedProcedure.handler(({ context }) => {
    return {
      message: "This is private",
      user: context.session?.user,
    };
  }),
  vendor: vendorRouter,
  buyer: buyerRouter,
  authOtp: authOtpRouter,
  product: productRouter,
  homepage: homepageRouter,
  cart: cartRouter,
  order: orderRouter,
  wishlist: wishlistRouter,
  review: reviewRouter,
  admin: adminRouter,
};
export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
