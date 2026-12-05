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

export async function isVendorSuspended(vendorId: string) {
  const profile = await db.query.vendorProfile.findFirst({
    where: eq(vendorProfile.userId, vendorId),
    columns: { verificationStatus: true },
  });
  return profile?.verificationStatus === "suspended";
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

    // Use a transaction to ensure atomicity - both operations succeed or both fail
    await db.transaction(async (tx) => {
      // Update user role to vendor
      console.log("Updating user role to vendor...");
      await tx.update(user).set({ role: "vendor" }).where(eq(user.id, userId));
      console.log("User role updated successfully");

      // Create vendor profile
      console.log("Creating vendor profile...");
      await tx.insert(vendorProfile).values({
        id: crypto.randomUUID(),
        userId,
        businessName,
        contactPhone,
        contactAddress,
        verificationStatus: "pending",
      });
      console.log("Vendor profile created successfully");
    });

    return { success: true };
  } catch (error) {
    console.error("Error in createVendorWithProfile:", error);
    throw error;
  }
}
