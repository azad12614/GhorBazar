import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { env } from "@GhorBazar/env/server";

// Create reusable transporter
let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    console.log("🔧 Initializing email transporter...");
    console.log("📧 GMAIL_USER:", env.GMAIL_USER ? "✓ Set" : "✗ Not set");
    console.log(
      "🔑 GMAIL_APP_PASSWORD:",
      env.GMAIL_APP_PASSWORD ? "✓ Set" : "✗ Not set",
    );
    console.log("📨 EMAIL_FROM:", env.EMAIL_FROM ? "✓ Set" : "✗ Not set");

    transporter = env.SMTP_HOST
      ? nodemailer.createTransport({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          secure: false,
        })
      : nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: env.GMAIL_USER,
            pass: env.GMAIL_APP_PASSWORD,
          },
        });

    console.log("✅ Email transporter initialized");
  }
  return transporter;
}

// Generate 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP email for verification
export async function sendVerificationOTP(email: string, otp: string) {
  try {
    console.log(`📤 Sending verification OTP to: ${email}`);
    const transporter = getTransporter();

    const info = await transporter.sendMail({
      from: `"GhorBazar" <${env.EMAIL_FROM}>`,
      to: email,
      subject: "Verify Your Email - GhorBazar",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
          <div style="background-color: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #003366; margin: 0; font-size: 28px; font-weight: 700;">GhorBazar</h1>
            </div>
            <h2 style="color: #0f172a; font-size: 24px; margin-bottom: 16px;">Welcome to GhorBazar!</h2>
            <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
              Thank you for creating an account. Please use the OTP below to verify your email address and get started with your construction materials marketplace.
            </p>
            <div style="text-align: center; margin: 32px 0;">
              <div style="display: inline-block; padding: 24px 48px; background-color: #f0f9ff; border: 2px dashed #003366; border-radius: 8px;">
                <span style="font-size: 36px; font-weight: 700; color: #003366; letter-spacing: 8px;">${otp}</span>
              </div>
            </div>
            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin-top: 24px; border-radius: 4px;">
              <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.5;">
                <strong>Security Notice:</strong> This OTP will expire in 10 minutes for your security.
              </p>
            </div>
            <hr style="border: none; border-top: 1px solid #d1d1d1; margin: 32px 0;" />
            <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin: 0;">
              If you didn't create an account with GhorBazar, you can safely ignore this email.
            </p>
          </div>
        </div>
      `,
      text: `Welcome to GhorBazar!\n\nYour verification OTP is: ${otp}\n\nThis OTP will expire in 10 minutes.\n\nIf you didn't sign up for GhorBazar, you can safely ignore this email.`,
    });

    console.log("✅ Verification email sent successfully:", info.messageId);
  } catch (error) {
    console.error("❌ Error sending verification email:", error);
    throw new Error(
      `Failed to send verification email: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

// Send OTP email for password reset
export async function sendPasswordResetOTP(email: string, otp: string) {
  try {
    console.log(`📤 Sending password reset OTP to: ${email}`);
    const transporter = getTransporter();

    const info = await transporter.sendMail({
      from: `"GhorBazar" <${env.EMAIL_FROM}>`,
      to: email,
      subject: "Reset Your Password - GhorBazar",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
          <div style="background-color: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #003366; margin: 0; font-size: 28px; font-weight: 700;">GhorBazar</h1>
            </div>
            <h2 style="color: #0f172a; font-size: 24px; margin-bottom: 16px;">Password Reset Request</h2>
            <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
              We received a request to reset your password. Please use the OTP below to create a new password for your account.
            </p>
            <div style="text-align: center; margin: 32px 0;">
              <div style="display: inline-block; padding: 24px 48px; background-color: #fef3c7; border: 2px dashed #f59e0b; border-radius: 8px;">
                <span style="font-size: 36px; font-weight: 700; color: #f59e0b; letter-spacing: 8px;">${otp}</span>
              </div>
            </div>
            <div style="background-color: #fee2e2; border-left: 4px solid #ef4444; padding: 16px; margin-top: 24px; border-radius: 4px;">
              <p style="color: #991b1b; font-size: 14px; margin: 0; line-height: 1.5;">
                <strong>Security Notice:</strong> This OTP will expire in 10 minutes for your security.
              </p>
            </div>
            <hr style="border: none; border-top: 1px solid #d1d1d1; margin: 32px 0;" />
            <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin: 0;">
              If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
            </p>
          </div>
        </div>
      `,
      text: `Password Reset Request\n\nYour password reset OTP is: ${otp}\n\nThis OTP will expire in 10 minutes.\n\nIf you didn't request a password reset, you can safely ignore this email.`,
    });

    console.log("✅ Password reset email sent successfully:", info.messageId);
  } catch (error) {
    console.error("❌ Error sending password reset email:", error);
    throw new Error(
      `Failed to send password reset email: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}
