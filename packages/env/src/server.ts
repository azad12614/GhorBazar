import dotenv from "dotenv";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// Get the project root (go up from packages/env/src to project root)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../../..");

// Try multiple .env locations
const envPaths = [
  path.join(projectRoot, ".env"),
  path.join(projectRoot, "apps/server/.env"),
  path.join(process.cwd(), ".env"),
];

let envLoaded = false;
for (const envPath of envPaths) {
  console.log(`🔍 Checking: ${envPath}, exists: ${fs.existsSync(envPath)}`);
  if (fs.existsSync(envPath)) {
    const result = dotenv.config({ path: envPath });
    if (!result.error) {
      console.log(`✅ Loaded environment variables from: ${envPath}`);
      console.log(
        `📋 Sample env check - DATABASE_URL defined: ${!!process.env.DATABASE_URL}`,
      );
      envLoaded = true;
      break;
    } else {
      console.log(`❌ Error loading ${envPath}:`, result.error);
    }
  }
}

if (!envLoaded) {
  console.warn(`⚠️  No .env file found. Tried: ${envPaths.join(", ")}`);
  console.log(`📍 Current working directory: ${process.cwd()}`);
  console.log(`📍 Module directory: ${__dirname}`);
  console.log(`📍 Project root: ${projectRoot}`);
}

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    CORS_ORIGIN: z.url(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    // Email: SMTP_HOST for a local test server, EMAIL_API_KEY for deployments.
    SMTP_HOST: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(54325),
    EMAIL_API_KEY: z.string().min(1).optional(),
    EMAIL_FROM: z.string().email(),
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
    // S3 Storage Configuration (Supabase S3-compatible)
    S3_ENDPOINT: z.string().url(),
    S3_ACCESS_KEY: z.string().min(1),
    S3_SECRET_KEY: z.string().min(1),
    S3_REGION: z.string().default("local"),
    // Supabase API (optional - for auth/realtime)
    SUPABASE_URL: z.string().url().optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});

if (!env.SMTP_HOST && !env.EMAIL_API_KEY) {
  throw new Error("No email service is set. Set SMTP_HOST or EMAIL_API_KEY.");
}
