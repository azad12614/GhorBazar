import type { RouterClient } from "@orpc/server";

import { protectedProcedure, publicProcedure } from "../index";
import { vendorRouter } from "./vendor";
import { buyerRouter } from "./buyer";
import { authOtpRouter } from "./auth-otp";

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
};
export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
