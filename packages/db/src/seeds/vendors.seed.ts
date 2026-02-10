import { db } from "../index";
import { user, account, vendorProfile } from "../schema";

export async function seedVendors() {
  console.log("👥 Creating vendors...");

  const vendors = [
    {
      name: "Confidence Cement Ltd",
      email: "confidence@ghorbazar.com",
      businessName: "Confidence Cement Limited",
      phone: "+8801700111111",
      address: "Kanchpur, Narayanganj",
      categoryIndex: 0, // Cement & Concrete
    },
    {
      name: "HB Bricks Industries",
      email: "hbbricks@ghorbazar.com",
      businessName: "HB Bricks Industries Ltd",
      phone: "+8801700222222",
      address: "Savar, Dhaka",
      categoryIndex: 1, // Bricks & Blocks
    },
    {
      name: "BSRM Steels Ltd",
      email: "bsrm@ghorbazar.com",
      businessName: "BSRM Steels Limited",
      phone: "+8801700333333",
      address: "Chittagong",
      categoryIndex: 2, // Steel & Iron
    },
    {
      name: "Sylhet Sand Suppliers",
      email: "sylhetsand@ghorbazar.com",
      businessName: "Sylhet Sand & Aggregates Co.",
      phone: "+8801700444444",
      address: "Sylhet",
      categoryIndex: 3, // Sand & Aggregates
    },
    {
      name: "Berger Paints Bangladesh",
      email: "berger@ghorbazar.com",
      businessName: "Berger Paints Bangladesh Ltd",
      phone: "+8801700555555",
      address: "Dhaka",
      categoryIndex: 4, // Paint & Coating
    },
    {
      name: "RAK Ceramics BD",
      email: "rak@ghorbazar.com",
      businessName: "RAK Ceramics Bangladesh Ltd",
      phone: "+8801700666666",
      address: "Gazipur",
      categoryIndex: 5, // Tiles & Flooring
    },
    {
      name: "RFL Plastics Ltd",
      email: "rfl@ghorbazar.com",
      businessName: "RFL Plastics Limited",
      phone: "+8801700777777",
      address: "Dhaka",
      categoryIndex: 6, // Plumbing
    },
    {
      name: "Walton Electrics",
      email: "walton@ghorbazar.com",
      businessName: "Walton Hi-Tech Industries Ltd",
      phone: "+8801700888888",
      address: "Gazipur",
      categoryIndex: 7, // Electrical
    },
  ];

  const vendorRecords = [];
  for (const vendor of vendors) {
    const vendorUserId = crypto.randomUUID();
    const vendorAccountId = crypto.randomUUID();
    const vendorProfileId = crypto.randomUUID();

    await db.insert(user).values({
      id: vendorUserId,
      name: vendor.name,
      email: vendor.email,
      emailVerified: true,
      role: "vendor",
      termsAcceptedAt: new Date(),
    });

    await db.insert(account).values({
      id: vendorAccountId,
      accountId: vendorUserId,
      providerId: "credential",
      userId: vendorUserId,
      password: "$2a$10$dummyhash",
    });

    await db.insert(vendorProfile).values({
      id: vendorProfileId,
      userId: vendorUserId,
      businessName: vendor.businessName,
      contactPhone: vendor.phone,
      contactAddress: vendor.address,
      verificationStatus: "verified",
    });

    vendorRecords.push({
      id: vendorUserId,
      categoryIndex: vendor.categoryIndex,
    });
  }

  console.log(`✅ Created ${vendorRecords.length} vendors`);

  return vendorRecords;
}
