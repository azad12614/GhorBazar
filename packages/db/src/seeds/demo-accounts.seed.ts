/**
 * Gives the demo buyer, vendor and admin a password so they can log in.
 * A role without its DEMO_*_PASSWORD variable is left alone.
 * Safe to run again: bun packages/db/src/seeds/demo-accounts.seed.ts
 */
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "../index";
import { account, user, vendorProfile } from "../schema/auth";

const settings = z
  .object({
    DEMO_BUYER_EMAIL: z.email().default("buyer@ghorbazar.com"),
    DEMO_BUYER_PASSWORD: z.string().min(12).optional(),
    DEMO_VENDOR_EMAIL: z.email().default("confidence@ghorbazar.com"),
    DEMO_VENDOR_PASSWORD: z.string().min(12).optional(),
    DEMO_ADMIN_EMAIL: z.email().default("admin@ghorbazar.com"),
    DEMO_ADMIN_PASSWORD: z.string().min(12).optional(),
  })
  .parse(
    Object.fromEntries(
      Object.entries(process.env).filter(([, value]) => value !== ""),
    ),
  );

// The default buyer and vendor emails match the seed data, so they log in to filled accounts.
const demoAccounts = [
  {
    role: "buyer",
    name: "Demo Buyer",
    email: settings.DEMO_BUYER_EMAIL,
    password: settings.DEMO_BUYER_PASSWORD,
  },
  {
    role: "vendor",
    name: "Confidence Cement Ltd",
    email: settings.DEMO_VENDOR_EMAIL,
    password: settings.DEMO_VENDOR_PASSWORD,
  },
  {
    role: "admin",
    name: "Demo Admin",
    email: settings.DEMO_ADMIN_EMAIL,
    password: settings.DEMO_ADMIN_PASSWORD,
  },
] as const;

async function ensureDemoAccount(
  demo: (typeof demoAccounts)[number] & { password: string },
) {
  const existing = await db.query.user.findFirst({
    where: eq(user.email, demo.email),
  });
  const userId = existing?.id ?? crypto.randomUUID();
  if (!existing) {
    await db.insert(user).values({
      id: userId,
      name: demo.name,
      email: demo.email,
      emailVerified: true,
      role: demo.role,
    });
  }

  const hash = await hashPassword(demo.password);
  const updated = await db
    .update(account)
    .set({ password: hash })
    .where(
      and(eq(account.userId, userId), eq(account.providerId, "credential")),
    )
    .returning({ id: account.id });
  if (updated.length === 0) {
    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: hash,
    });
  }

  // Only an approved vendor can add products.
  if (demo.role === "vendor") {
    await db
      .update(vendorProfile)
      .set({ verificationStatus: "approved" })
      .where(eq(vendorProfile.userId, userId));
  }
}

export async function seedDemoAccounts() {
  for (const demo of demoAccounts) {
    const { password } = demo;
    if (!password) {
      console.warn(`Skipped demo ${demo.role}: no password variable is set`);
      continue;
    }
    await ensureDemoAccount({ ...demo, password });
    console.log(`Demo ${demo.role} can log in as ${demo.email}`);
  }
}

if (import.meta.main) {
  await seedDemoAccounts();
  process.exit(0);
}
