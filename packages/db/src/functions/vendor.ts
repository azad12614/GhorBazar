/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { db } from "../index";
import { user, vendorProfile } from "../schema/auth";
import { eq } from "drizzle-orm";

export async function createVendorProfile({
  userId,
  businessName,
  contactPhone,
  contactAddress,
}: {
  userId: string;
  businessName: string;
  contactPhone: string;
  contactAddress?: string;
}) {
  return await db.insert(vendorProfile).values({
    id: crypto.randomUUID(),
    userId,
    businessName,
    contactPhone,
    contactAddress,
    verificationStatus: "pending",
  });
}

export async function getUserWithVendorProfile(userId: string) {
  return await db.query.user.findFirst({
    where: eq(user.id, userId),
    with: {
      vendorProfile: true,
    },
  });
}

export async function updateVendorProfile(
  userId: string,
  data: Partial<{
    businessName: string;
    contactPhone: string;
    contactAddress: string;
  }>,
) {
  return await db
    .update(vendorProfile)
    .set(data)
    .where(eq(vendorProfile.userId, userId));
}

export async function updateVendorVerificationStatus(
  vendorProfileId: string,
  verificationStatus: "pending" | "approved" | "rejected",
) {
  return await db
    .update(vendorProfile)
    .set({ verificationStatus })
    .where(eq(vendorProfile.id, vendorProfileId));
}

export async function updateUserRole(userId: string, role: "buyer" | "vendor") {
  return await db.update(user).set({ role }).where(eq(user.id, userId));
}

export async function createVendorWithProfile({
  userId,
  businessName,
  contactPhone,
  contactAddress,
}: {
  userId: string;
  businessName: string;
  contactPhone: string;
  contactAddress?: string;
}) {
  try {
    console.log("Creating vendor profile for user:", userId);

    // Update user role to vendor
    console.log("Updating user role to vendor...");
    await updateUserRole(userId, "vendor");
    console.log("User role updated successfully");

    // Create vendor profile
    console.log("Creating vendor profile...");
    await createVendorProfile({
      userId,
      businessName,
      contactPhone,
      contactAddress,
    });
    console.log("Vendor profile created successfully");

    return { success: true };
  } catch (error) {
    console.error("Error in createVendorWithProfile:", error);
    throw error;
  }
}
