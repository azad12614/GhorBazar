import { db } from "@GhorBazar/db";
import * as schema from "@GhorBazar/db/schema/auth";
import { env } from "@GhorBazar/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",

    schema: schema,
  }),
  trustedOrigins: [env.CORS_ORIGIN],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: false, // Don't allow setting via signup
      },
      image: {
        type: "string",
        required: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
      enabled: !!env.GOOGLE_CLIENT_ID,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days default
    updateAge: 60 * 60 * 24, // Update daily
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24 * 30, // 30 days for remember me
    },
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      secure: env.NODE_ENV === "production",
      httpOnly: true,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Enforce one email per user across all authentication methods
          // This hook is called before any user creation (email/password or OAuth)
          if (user.email) {
            const existingUser = await db.query.user.findFirst({
              where: (users: any, { eq }: any) => eq(users.email, user.email),
            });

            if (existingUser) {
              throw new Error(
                `An account with email ${user.email} already exists. Each email can only be registered once. Please sign in with your existing account.`,
              );
            }
          }
          return { data: user };
        },
      },
    },
    account: {
      create: {
        before: async (account) => {
          // Additional check for OAuth accounts trying to link to existing email
          if (account.accountId) {
            // This is an OAuth account
            const user = await db.query.user.findFirst({
              where: (users: any, { eq }: any) => eq(users.id, account.userId),
            });

            if (user?.email) {
              // Check if this email is already used with a different auth method
              const existingAccounts = await db.query.account.findMany({
                where: (accounts: any, { eq }: any) =>
                  eq(accounts.userId, user.id),
              });

              // If user already has an email/password account, don't allow OAuth
              // If user already has OAuth, don't allow another OAuth with same email
              if (existingAccounts.length > 0) {
                const hasCredential = existingAccounts.some(
                  (acc: any) => acc.providerId === "credential",
                );
                const hasOAuth = existingAccounts.some(
                  (acc: any) => acc.providerId !== "credential",
                );

                if (
                  (hasCredential && account.providerId !== "credential") ||
                  (hasOAuth && account.providerId === "credential")
                ) {
                  throw new Error(
                    `This email is already registered using a different sign-in method. Please use your existing sign-in method.`,
                  );
                }
              }
            }
          }
          return { data: account };
        },
      },
    },
  },
  plugins: [],
});

export * from "./email-service";
export * from "./storage-service-s3";
export * from "./storage-constants";
