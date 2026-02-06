import { db } from "../index";
import { user, account, buyerProfile, buyerAddress } from "../schema";

export async function seedBuyers() {
  console.log("👤 Creating buyer user...");

  const buyerUserId = crypto.randomUUID();
  const buyerAccountId = crypto.randomUUID();
  const buyerProfileId = crypto.randomUUID();
  const buyerAddressId = crypto.randomUUID();

  await db.insert(user).values({
    id: buyerUserId,
    name: "Demo Buyer",
    email: "buyer@ghorbazar.com",
    emailVerified: true,
    role: "buyer",
    termsAcceptedAt: new Date(),
  });

  await db.insert(account).values({
    id: buyerAccountId,
    accountId: buyerUserId,
    providerId: "credential",
    userId: buyerUserId,
    password: "$2a$10$dummyhash",
  });

  await db.insert(buyerProfile).values({
    id: buyerProfileId,
    userId: buyerUserId,
    phoneNumber: "+8801711223344",
    dateOfBirth: new Date("1990-01-15"),
  });

  await db.insert(buyerAddress).values({
    id: buyerAddressId,
    userId: buyerUserId,
    label: "Home",
    fullName: "Demo Buyer",
    phoneNumber: "+8801711223344",
    addressLine1: "456 Residential Road",
    addressLine2: "Apt 3B",
    city: "Dhaka",
    district: "Dhaka",
    postalCode: "1200",
    isDefault: true,
  });

  console.log("✅ Created buyer user with profile and address");

  return { buyerId: buyerUserId };
}
