import { eq, and, desc } from "drizzle-orm";
import { db } from "../index";
import { user, buyerProfile, buyerAddress } from "../schema/auth";

export async function createBuyerProfile({ userId }: { userId: string }) {
  return await db
    .insert(buyerProfile)
    .values({
      id: crypto.randomUUID(),
      userId,
      // phoneNumber, dateOfBirth, profilePicture are nullable - user fills via settings
    })
    .returning();
}

export async function updateBuyerProfile(
  userId: string,
  data: {
    name?: string;
    email?: string;
    phoneNumber?: string;
    dateOfBirth?: Date;
    profilePicture?: string | null;
  },
) {
  // Update user table (name, email, profilePicture -> image)
  if (data.name || data.email || data.profilePicture !== undefined) {
    await db
      .update(user)
      .set({
        ...(data.name && { name: data.name }),
        ...(data.email && { email: data.email }),
        // Allow null to clear the image
        ...(data.profilePicture !== undefined && {
          image: data.profilePicture || null,
        }),
        updatedAt: new Date(),
      })
      .where(eq(user.id, userId));
  }

  // Update or create buyer profile
  const profile = await db.query.buyerProfile.findFirst({
    where: (fields, { eq }) => eq(fields.userId, userId),
  });

  if (profile) {
    await db
      .update(buyerProfile)
      .set({
        ...(data.phoneNumber !== undefined && {
          phoneNumber: data.phoneNumber,
        }),
        ...(data.dateOfBirth && { dateOfBirth: data.dateOfBirth }),
        // Allow null to clear the profile picture
        ...(data.profilePicture !== undefined && {
          profilePicture: data.profilePicture || null,
        }),
        updatedAt: new Date(),
      })
      .where(eq(buyerProfile.userId, userId));
  } else {
    await db.insert(buyerProfile).values({
      id: crypto.randomUUID(),
      userId,
      phoneNumber: data.phoneNumber,
      dateOfBirth: data.dateOfBirth,
      profilePicture: data.profilePicture || null,
    });
  }
}

export async function getBuyerProfile(userId: string) {
  const userData = await db.query.user.findFirst({
    where: eq(user.id, userId),
    with: {
      buyerProfile: true,
      addresses: {
        orderBy: [desc(buyerAddress.isDefault)],
      },
    },
  });
  return userData;
}

export async function createBuyerAddress(
  userId: string,
  data: {
    label: string;
    fullName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    district: string;
    postalCode?: string;
    isDefault: boolean;
  },
) {
  // If setting as default, unset other defaults first
  if (data.isDefault) {
    await db
      .update(buyerAddress)
      .set({ isDefault: false })
      .where(eq(buyerAddress.userId, userId));
  }

  const newAddress = await db
    .insert(buyerAddress)
    .values({
      id: crypto.randomUUID(),
      userId,
      ...data,
    })
    .returning();

  return newAddress[0]!;
}

export async function updateBuyerAddress(
  userId: string,
  addressId: string,
  data: Partial<{
    label: string;
    fullName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    district: string;
    postalCode: string;
    isDefault: boolean;
  }>,
) {
  // If setting as default, unset other defaults first
  if (data.isDefault) {
    await db
      .update(buyerAddress)
      .set({ isDefault: false })
      .where(eq(buyerAddress.userId, userId));
  }

  const updated = await db
    .update(buyerAddress)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(buyerAddress.id, addressId), eq(buyerAddress.userId, userId)))
    .returning();

  return updated[0] ?? null;
}

export async function deleteBuyerAddress(userId: string, addressId: string) {
  await db
    .delete(buyerAddress)
    .where(
      and(eq(buyerAddress.id, addressId), eq(buyerAddress.userId, userId)),
    );
}

export async function setDefaultAddress(userId: string, addressId: string) {
  // Unset all defaults
  await db
    .update(buyerAddress)
    .set({ isDefault: false })
    .where(eq(buyerAddress.userId, userId));

  // Set new default
  await db
    .update(buyerAddress)
    .set({ isDefault: true, updatedAt: new Date() })
    .where(
      and(eq(buyerAddress.id, addressId), eq(buyerAddress.userId, userId)),
    );
}
