import { db } from "../index";
import { user, account, vendorProfile } from "../schema";

export type VendorSeed = { id: string; categoryIndex: number };

export async function seedVendors() {
  console.log("👥 Creating vendors...");

  const vendors = [
    // Cement & Concrete
    {
      name: "Confidence Cement Ltd",
      email: "confidence@ghorbazar.com",
      businessName: "Confidence Cement Limited",
      phone: "+8801700111111",
      address: "Kanchpur, Narayanganj",
      categoryIndex: 0,
    },
    {
      name: "Shah Cement Ltd",
      email: "shah.cement@ghorbazar.com",
      businessName: "Shah Cement Industries Limited",
      phone: "+8801713456789",
      address: "Kanchpur Industrial Area, Narayanganj-1410",
      categoryIndex: 0,
    },
    // Bricks & Blocks
    {
      name: "HB Bricks Industries",
      email: "hbbricks@ghorbazar.com",
      businessName: "HB Bricks Industries Ltd",
      phone: "+8801700222222",
      address: "Savar, Dhaka",
      categoryIndex: 1,
    },
    {
      name: "ACI Limited",
      email: "aci.bricks@ghorbazar.com",
      businessName: "ACI Bricks & Blocks Division",
      phone: "+8801798765432",
      address: "Savar, Dhaka-1340",
      categoryIndex: 1,
    },
    // Steel & Iron
    {
      name: "BSRM Steels Ltd",
      email: "bsrm@ghorbazar.com",
      businessName: "BSRM Steels Limited",
      phone: "+8801700333333",
      address: "Chittagong",
      categoryIndex: 2,
    },
    {
      name: "Adhunik Metal BD",
      email: "info@adhunikmetalbd.com",
      businessName: "Adhunik Metal Bangladesh",
      phone: "+8801717717183",
      address: "Kajlarpar, Notun Rasta, Jatrabari, Dhaka-1236",
      categoryIndex: 2,
    },
    // Sand & Aggregates
    {
      name: "Sylhet Sand Suppliers",
      email: "sylhetsand@ghorbazar.com",
      businessName: "Sylhet Sand & Aggregates Co.",
      phone: "+8801700444444",
      address: "Sylhet",
      categoryIndex: 3,
    },
    // Paint & Coating
    {
      name: "Berger Paints Bangladesh",
      email: "berger@ghorbazar.com",
      businessName: "Berger Paints Bangladesh Ltd",
      phone: "+8801700555555",
      address: "Dhaka",
      categoryIndex: 4,
    },
    {
      name: "Asian Paints Bangladesh",
      email: "asian.paints@ghorbazar.com",
      businessName: "Asian Paints Bangladesh Limited",
      phone: "+8801912345678",
      address: "Bhaluka, Mymensingh-2240",
      categoryIndex: 4,
    },
    // Tiles & Flooring
    {
      name: "RAK Ceramics BD",
      email: "rak@ghorbazar.com",
      businessName: "RAK Ceramics Bangladesh Ltd",
      phone: "+8801700666666",
      address: "Gazipur",
      categoryIndex: 5,
    },
    {
      name: "Akij Ceramics",
      email: "akij.ceramics@ghorbazar.com",
      businessName: "Akij Ceramics Limited",
      phone: "+8801422334455",
      address: "Dhamrai, Dhaka-1350",
      categoryIndex: 5,
    },
    // Plumbing & Sanitary
    {
      name: "RFL Plastics Ltd",
      email: "rfl@ghorbazar.com",
      businessName: "RFL Plastics Limited",
      phone: "+8801700777777",
      address: "Dhaka",
      categoryIndex: 6,
    },
    {
      name: "Stella Sanitary",
      email: "sales@stellasanitary.com",
      businessName: "Stella Sanitary Ware Limited",
      phone: "+8801755889900",
      address: "Mouchak, Kaliakair, Gazipur-1750",
      categoryIndex: 6,
    },
    // Electrical
    {
      name: "Walton Electrics",
      email: "walton@ghorbazar.com",
      businessName: "Walton Hi-Tech Industries Ltd",
      phone: "+8801700888888",
      address: "Gazipur",
      categoryIndex: 7,
    },
    {
      name: "Bangladesh Cable Shilpa",
      email: "bcs.electrical@ghorbazar.com",
      businessName: "Bangladesh Cable Shilpa Limited (BCSL)",
      phone: "+8801533221144",
      address: "Tongi, Gazipur-1711",
      categoryIndex: 7,
    },
  ];

  const vendorRecords: VendorSeed[] = [];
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
