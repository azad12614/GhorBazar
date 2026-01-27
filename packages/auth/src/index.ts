import { db } from "@GhorBazar/db";
import * as schema from "@GhorBazar/db/schema/auth";
import { env } from "@GhorBazar/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { ServerClient } from "postmark";

const postmarkClient = new ServerClient(env.POSTMARK_API_KEY);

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
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    sendVerificationOnSignUp: true,
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID || "",
      clientSecret: env.GOOGLE_CLIENT_SECRET || "",
      enabled: !!env.GOOGLE_CLIENT_ID,
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({
      user,
      url,
    }: {
      user: { email: string };
      url: string;
    }) => {
      await postmarkClient.sendEmail({
        From: env.EMAIL_FROM,
        To: user.email,
        Subject: "Verify Your Email - GhorBazar",
        HtmlBody: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
            <div style="background-color: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <div style="text-align: center; margin-bottom: 24px;">
                <h1 style="color: #003366; margin: 0; font-size: 28px; font-weight: 700;">GhorBazar</h1>
              </div>
              <h2 style="color: #0f172a; font-size: 24px; margin-bottom: 16px;">Welcome to GhorBazar!</h2>
              <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
                Thank you for creating an account. Please verify your email address to get started with your construction materials marketplace.
              </p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${url}" style="display: inline-block; padding: 14px 32px; background-color: #003366; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                  Verify Email Address
                </a>
              </div>
              <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-top: 24px;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="color: #4a90e2; font-size: 12px; word-break: break-all; background-color: #f1f5f9; padding: 12px; border-radius: 4px; margin-top: 8px;">
                ${url}
              </p>
              <hr style="border: none; border-top: 1px solid #d1d1d1; margin: 32px 0;" />
              <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin: 0;">
                If you didn't create an account with GhorBazar, you can safely ignore this email.
              </p>
            </div>
          </div>
        `,
        TextBody: `Welcome to GhorBazar!\n\nPlease verify your email address by visiting this link:\n${url}\n\nIf you didn't sign up for GhorBazar, you can safely ignore this email.`,
      });
    },
  },
  passwordReset: {
    sendResetEmail: async ({
      user,
      url,
    }: {
      user: { email: string };
      url: string;
    }) => {
      await postmarkClient.sendEmail({
        From: env.EMAIL_FROM,
        To: user.email,
        Subject: "Reset Your Password - GhorBazar",
        HtmlBody: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
            <div style="background-color: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <div style="text-align: center; margin-bottom: 24px;">
                <h1 style="color: #003366; margin: 0; font-size: 28px; font-weight: 700;">GhorBazar</h1>
              </div>
              <h2 style="color: #0f172a; font-size: 24px; margin-bottom: 16px;">Password Reset Request</h2>
              <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
                We received a request to reset your password. Click the button below to create a new password for your account.
              </p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${url}" style="display: inline-block; padding: 14px 32px; background-color: #4a90e2; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                  Reset Password
                </a>
              </div>
              <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-top: 24px;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="color: #4a90e2; font-size: 12px; word-break: break-all; background-color: #f1f5f9; padding: 12px; border-radius: 4px; margin-top: 8px;">
                ${url}
              </p>
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin-top: 24px; border-radius: 4px;">
                <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.5;">
                  <strong>Security Notice:</strong> This password reset link will expire in 1 hour for your security.
                </p>
              </div>
              <hr style="border: none; border-top: 1px solid #d1d1d1; margin: 32px 0;" />
              <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin: 0;">
                If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>
            </div>
          </div>
        `,
        TextBody: `Password Reset Request\n\nWe received a request to reset your password. Visit this link to create a new password:\n${url}\n\nThis link will expire in 1 hour.\n\nIf you didn't request a password reset, you can safely ignore this email.`,
      });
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
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
  },
  plugins: [],
});
