import { db } from "./index";
import {
  category,
  subcategory,
  product,
  banner,
  featuredProduct,
  user,
  vendorProfile,
  account,
  buyerProfile,
  buyerAddress,
  cart,
  cartItem,
  order,
  orderItem,
  orderTracking,
  payment,
  wishlist,
  notification,
} from "./schema";

export async function seed() {
  console.log("🌱 Starting database seeding...");

  // ===== PHASE 1: Create 8 Vendors (One per Category) =====
  console.log("👥 Creating 8 category-specific vendors...");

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

  // ===== PHASE 2: Seed Categories =====
  console.log("📁 Seeding categories...");

  const categories = [
    {
      id: crypto.randomUUID(),
      name: "Cement & Concrete",
      slug: "cement-concrete",
      icon: "🏗️",
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Bricks & Blocks",
      slug: "bricks-blocks",
      icon: "🧱",
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Steel & Iron",
      slug: "steel-iron",
      icon: "⚙️",
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "Sand & Aggregates",
      slug: "sand-aggregates",
      icon: "🏔️",
      displayOrder: 4,
    },
    {
      id: crypto.randomUUID(),
      name: "Paint & Coating",
      slug: "paint-coating",
      icon: "🎨",
      displayOrder: 5,
    },
    {
      id: crypto.randomUUID(),
      name: "Tiles & Flooring",
      slug: "tiles-flooring",
      icon: "🔲",
      displayOrder: 6,
    },
    {
      id: crypto.randomUUID(),
      name: "Plumbing",
      slug: "plumbing",
      icon: "🚰",
      displayOrder: 7,
    },
    {
      id: crypto.randomUUID(),
      name: "Electrical",
      slug: "electrical",
      icon: "⚡",
      displayOrder: 8,
    },
  ];

  const categoryRecords = await db
    .insert(category)
    .values(categories)
    .returning();
  console.log(`✅ Created ${categoryRecords.length} categories`);

  // ===== PHASE 3: Seed All Subcategories =====
  console.log("📂 Seeding subcategories...");

  const subcategories = [
    // Cement & Concrete (0)
    {
      id: crypto.randomUUID(),
      name: "OPC Cement",
      slug: "opc-cement",
      categoryId: categoryRecords[0].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "PCC Cement",
      slug: "pcc-cement",
      categoryId: categoryRecords[0].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "White Cement",
      slug: "white-cement",
      categoryId: categoryRecords[0].id,
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "Ready Mix Concrete",
      slug: "ready-mix-concrete",
      categoryId: categoryRecords[0].id,
      displayOrder: 4,
    },

    // Bricks & Blocks (1)
    {
      id: crypto.randomUUID(),
      name: "Red Bricks",
      slug: "red-bricks",
      categoryId: categoryRecords[1].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Concrete Blocks",
      slug: "concrete-blocks",
      categoryId: categoryRecords[1].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Hollow Blocks",
      slug: "hollow-blocks",
      categoryId: categoryRecords[1].id,
      displayOrder: 3,
    },

    // Steel & Iron (2)
    {
      id: crypto.randomUUID(),
      name: "TMT Bars",
      slug: "tmt-bars",
      categoryId: categoryRecords[2].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Steel Angles & Channels",
      slug: "steel-angles-channels",
      categoryId: categoryRecords[2].id,
      displayOrder: 2,
    },

    // Sand & Aggregates (3)
    {
      id: crypto.randomUUID(),
      name: "River Sand",
      slug: "river-sand",
      categoryId: categoryRecords[3].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Stone Chips",
      slug: "stone-chips",
      categoryId: categoryRecords[3].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Coarse Aggregates",
      slug: "coarse-aggregates",
      categoryId: categoryRecords[3].id,
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "Fine Aggregates",
      slug: "fine-aggregates",
      categoryId: categoryRecords[3].id,
      displayOrder: 4,
    },

    // Paint & Coating (4)
    {
      id: crypto.randomUUID(),
      name: "Exterior Paint",
      slug: "exterior-paint",
      categoryId: categoryRecords[4].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Interior Paint",
      slug: "interior-paint",
      categoryId: categoryRecords[4].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Wood Paint",
      slug: "wood-paint",
      categoryId: categoryRecords[4].id,
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "Primer & Putty",
      slug: "primer-putty",
      categoryId: categoryRecords[4].id,
      displayOrder: 4,
    },

    // Tiles & Flooring (5)
    {
      id: crypto.randomUUID(),
      name: "Ceramic Tiles",
      slug: "ceramic-tiles",
      categoryId: categoryRecords[5].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Vitrified Tiles",
      slug: "vitrified-tiles",
      categoryId: categoryRecords[5].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Wall Tiles",
      slug: "wall-tiles",
      categoryId: categoryRecords[5].id,
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "Marble & Granite",
      slug: "marble-granite",
      categoryId: categoryRecords[5].id,
      displayOrder: 4,
    },

    // Plumbing (6)
    {
      id: crypto.randomUUID(),
      name: "PVC Pipes",
      slug: "pvc-pipes",
      categoryId: categoryRecords[6].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Fittings & Valves",
      slug: "fittings-valves",
      categoryId: categoryRecords[6].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Sanitary Ware",
      slug: "sanitary-ware",
      categoryId: categoryRecords[6].id,
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "Water Tanks",
      slug: "water-tanks",
      categoryId: categoryRecords[6].id,
      displayOrder: 4,
    },

    // Electrical (7)
    {
      id: crypto.randomUUID(),
      name: "Wires & Cables",
      slug: "wires-cables",
      categoryId: categoryRecords[7].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Switches & Sockets",
      slug: "switches-sockets",
      categoryId: categoryRecords[7].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "Circuit Breakers",
      slug: "circuit-breakers",
      categoryId: categoryRecords[7].id,
      displayOrder: 3,
    },
    {
      id: crypto.randomUUID(),
      name: "LED Lights",
      slug: "led-lights",
      categoryId: categoryRecords[7].id,
      displayOrder: 4,
    },
  ];

  const subcategoryRecords = await db
    .insert(subcategory)
    .values(subcategories)
    .returning();
  console.log(`✅ Created ${subcategoryRecords.length} subcategories`);

  // ===== PHASE 4: Seed Real Products =====
  console.log("📦 Seeding products...");

  const productsList = [
    // ===== BSRM Products (Steel & Iron) - Category 2, Vendor 2 =====
    {
      name: "BSRM 500W TMT Bar 16mm",
      category: 2,
      sub: 7, // TMT Bars
      price: "93500.00",
      sale: null,
      stock: 100,
      brand: "BSRM",
      desc: "BSRM 500W Grade TMT reinforcement bars 16mm. Earthquake resistant, high strength.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 42,
    },
    {
      name: "BSRM 500W TMT Bar 20mm",
      category: 2,
      sub: 7,
      price: "94000.00",
      sale: null,
      stock: 80,
      brand: "BSRM",
      desc: "BSRM 500W Grade TMT reinforcement bars 20mm. Superior bonding strength.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "4.9",
      reviewCount: 38,
    },
    {
      name: "BSRM 550W TMT Bar 12mm",
      category: 2,
      sub: 7,
      price: "95500.00",
      sale: null,
      stock: 120,
      brand: "BSRM",
      desc: "BSRM 550W high-strength TMT bars 12mm. Premium quality for structural work.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "4.7",
      reviewCount: 35,
    },
    {
      name: "BSRM 550W TMT Bar 16mm",
      category: 2,
      sub: 7,
      price: "96000.00",
      sale: "94500.00",
      stock: 90,
      brand: "BSRM",
      desc: "BSRM 550W TMT bars 16mm. Excellent ductility and weldability.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 28,
    },
    {
      name: "BSRM Xtreme TMT Bar 20mm",
      category: 2,
      sub: 7,
      price: "98000.00",
      sale: null,
      stock: 60,
      brand: "BSRM",
      desc: "BSRM Xtreme B500CWR/DWR grade. Premium high-strength TMT bars for heavy construction.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "5.0",
      reviewCount: 22,
    },
    {
      name: "BSRM Xtrong Angle ASTM A572",
      category: 2,
      sub: 8, // Steel Angles & Channels
      price: "89000.00",
      sale: null,
      stock: 50,
      brand: "BSRM",
      desc: "BSRM Xtrong Steel Angles ASTM A572 Grade 50. For structural support.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "4.6",
      reviewCount: 18,
    },

    // ===== HB Bricks (Bricks & Blocks) - Category 1, Vendor 1 =====
    {
      name: "HB Red Bricks 1st Class",
      category: 1,
      sub: 4, // Red Bricks
      price: "9.50",
      sale: null,
      stock: 10000,
      brand: "HB",
      desc: "HB premium 1st class red bricks. Standard size, high compressive strength.",
      unitType: "piece" as const,
      minOrder: 1000,
      rating: "4.5",
      reviewCount: 156,
    },
    {
      name: "HB Red Bricks 2nd Class",
      category: 1,
      sub: 4,
      price: "8.50",
      sale: null,
      stock: 15000,
      brand: "HB",
      desc: "HB 2nd class red bricks. Good quality for standard construction.",
      unitType: "piece" as const,
      minOrder: 1000,
      rating: "4.2",
      reviewCount: 98,
    },
    {
      name: "HB Concrete Blocks 6 inch",
      category: 1,
      sub: 5, // Concrete Blocks
      price: "35.00",
      sale: "32.00",
      stock: 5000,
      brand: "HB",
      desc: "HB 6 inch concrete blocks. Ideal for partition walls.",
      unitType: "piece" as const,
      minOrder: 100,
      rating: "4.4",
      reviewCount: 45,
    },
    {
      name: "HB Hollow Blocks 8 inch",
      category: 1,
      sub: 6, // Hollow Blocks
      price: "42.00",
      sale: null,
      stock: 4000,
      brand: "HB",
      desc: "HB 8 inch hollow blocks. Lightweight and durable.",
      unitType: "piece" as const,
      minOrder: 100,
      rating: "4.3",
      reviewCount: 38,
    },

    // ===== Confidence Cement - Category 0, Vendor 0 =====
    {
      name: "Confidence OPC 50kg Bag",
      category: 0,
      sub: 0, // OPC Cement
      price: "500.00",
      sale: "480.00",
      stock: 1000,
      brand: "Confidence",
      desc: "Confidence Ordinary Portland Cement 50kg. Superior strength and durability.",
      unitType: "bag" as const,
      minOrder: 10,
      rating: "4.7",
      reviewCount: 234,
    },
    {
      name: "Confidence PCC 50kg Bag",
      category: 0,
      sub: 1, // PCC Cement
      price: "520.00",
      sale: null,
      stock: 800,
      brand: "Confidence",
      desc: "Confidence Portland Composite Cement 50kg. Eco-friendly and strong.",
      unitType: "bag" as const,
      minOrder: 10,
      rating: "4.6",
      reviewCount: 187,
    },
    {
      name: "Confidence White Cement 25kg",
      category: 0,
      sub: 2, // White Cement
      price: "875.00",
      sale: null,
      stock: 400,
      brand: "Confidence",
      desc: "Confidence White Cement 25kg. For finishing and decorative work.",
      unitType: "bag" as const,
      minOrder: 5,
      rating: "4.8",
      reviewCount: 92,
    },
    {
      name: "Confidence Ready Mix Concrete",
      category: 0,
      sub: 3, // Ready Mix Concrete
      price: "8.50",
      sale: null,
      stock: 50000,
      brand: "Confidence",
      desc: "Confidence Ready Mix Concrete. Multiple grades available, delivered to site.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.9",
      reviewCount: 67,
    },

    // ===== Sand & Aggregates - Category 3, Vendor 3 =====
    {
      name: "Sylhet River Sand Fine",
      category: 3,
      sub: 9, // River Sand
      price: "55.00",
      sale: "50.00",
      stock: 10000,
      brand: null,
      desc: "Premium quality Sylhet river sand. Ideal for plastering and concrete.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.5",
      reviewCount: 128,
    },
    {
      name: "Stone Chips 20mm",
      category: 3,
      sub: 10, // Stone Chips
      price: "48.00",
      sale: null,
      stock: 8000,
      brand: null,
      desc: "20mm crushed stone chips. For concrete mixing and foundation work.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.3",
      reviewCount: 95,
    },
    {
      name: "Coarse Aggregates 12mm",
      category: 3,
      sub: 11, // Coarse Aggregates
      price: "52.00",
      sale: null,
      stock: 7000,
      brand: null,
      desc: "12mm coarse aggregates. Standard grade for construction.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.2",
      reviewCount: 72,
    },
    {
      name: "Fine Aggregates Construction Grade",
      category: 3,
      sub: 12, // Fine Aggregates
      price: "45.00",
      sale: null,
      stock: 9000,
      brand: null,
      desc: "Fine aggregates for concrete and masonry work.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.1",
      reviewCount: 58,
    },

    // ===== Berger Paints - Category 4, Vendor 4 =====
    {
      name: "Berger Weather Coat 20L White",
      category: 4,
      sub: 13, // Exterior Paint
      price: "8500.00",
      sale: "7999.00",
      stock: 150,
      brand: "Berger",
      desc: "Berger Weather Coat exterior emulsion 20L. Weather resistant, long-lasting.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 143,
    },
    {
      name: "Berger Easy Clean 20L",
      category: 4,
      sub: 14, // Interior Paint
      price: "7200.00",
      sale: null,
      stock: 180,
      brand: "Berger",
      desc: "Berger Easy Clean interior emulsion 20L. Stain resistant, smooth finish.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.7",
      reviewCount: 118,
    },
    {
      name: "Berger Wood Finish Varnish 4L",
      category: 4,
      sub: 15, // Wood Paint
      price: "2800.00",
      sale: null,
      stock: 200,
      brand: "Berger",
      desc: "Berger wood finish varnish 4L. Enhances natural wood grain.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.6",
      reviewCount: 87,
    },
    {
      name: "Berger Wall Putty 20kg",
      category: 4,
      sub: 16, // Primer & Putty
      price: "850.00",
      sale: "799.00",
      stock: 300,
      brand: "Berger",
      desc: "Berger wall putty 20kg. For smooth wall finish before painting.",
      unitType: "bag" as const,
      minOrder: 1,
      rating: "4.5",
      reviewCount: 165,
    },

    // ===== RAK Ceramics - Category 5, Vendor 5 =====
    {
      name: "RAK Porcelain Floor Tiles 600x600mm",
      category: 5,
      sub: 17, // Ceramic Tiles
      price: "450.00",
      sale: "399.00",
      stock: 2000,
      brand: "RAK Ceramics",
      desc: "RAK premium porcelain floor tiles 600x600mm. Non-slip, durable.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.9",
      reviewCount: 201,
    },
    {
      name: "RAK Vitrified Tiles 800x800mm",
      category: 5,
      sub: 18, // Vitrified Tiles
      price: "680.00",
      sale: null,
      stock: 1500,
      brand: "RAK Ceramics",
      desc: "RAK vitrified tiles 800x800mm. High gloss finish, low water absorption.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.8",
      reviewCount: 156,
    },
    {
      name: "RAK Wall Tiles 300x450mm",
      category: 5,
      sub: 19, // Wall Tiles
      price: "280.00",
      sale: null,
      stock: 3000,
      brand: "RAK Ceramics",
      desc: "RAK ceramic wall tiles 300x450mm. Ideal for bathroom and kitchen.",
      unitType: "piece" as const,
      minOrder: 20,
      rating: "4.6",
      reviewCount: 132,
    },
    {
      name: "RAK Marble Look Tiles 600x1200mm",
      category: 5,
      sub: 20, // Marble & Granite
      price: "1200.00",
      sale: "1099.00",
      stock: 800,
      brand: "RAK Ceramics",
      desc: "RAK marble look porcelain tiles 600x1200mm. Elegant and luxurious.",
      unitType: "piece" as const,
      minOrder: 5,
      rating: "5.0",
      reviewCount: 78,
    },

    // ===== RFL Plumbing - Category 6, Vendor 6 =====
    {
      name: "RFL UPVC Pipe 2 inch x 10ft",
      category: 6,
      sub: 21, // PVC Pipes
      price: "320.00",
      sale: "299.00",
      stock: 1000,
      brand: "RFL",
      desc: "RFL UPVC water supply pipe 2 inch, 10 feet length. Schedule 40.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.7",
      reviewCount: 189,
    },
    {
      name: "RFL Ball Valve Brass 1 inch",
      category: 6,
      sub: 22, // Fittings & Valves
      price: "450.00",
      sale: null,
      stock: 500,
      brand: "RFL",
      desc: "RFL brass ball valve 1 inch. Durable and leak-proof.",
      unitType: "piece" as const,
      minOrder: 5,
      rating: "4.6",
      reviewCount: 124,
    },
    {
      name: "RFL Commode Set White",
      category: 6,
      sub: 23, // Sanitary Ware
      price: "12500.00",
      sale: "11999.00",
      stock: 80,
      brand: "RFL",
      desc: "RFL European style wall hung commode with soft close seat.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 95,
    },
    {
      name: "RFL Water Tank 500L",
      category: 6,
      sub: 24, // Water Tanks
      price: "8500.00",
      sale: null,
      stock: 120,
      brand: "RFL",
      desc: "RFL plastic water tank 500 liters. UV protected, food-grade plastic.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.5",
      reviewCount: 108,
    },

    // ===== Walton Electrical - Category 7, Vendor 7 =====
    {
      name: "Walton Copper Cable 2.5mm per meter",
      category: 7,
      sub: 25, // Wires & Cables
      price: "45.00",
      sale: null,
      stock: 5000,
      brand: "Walton",
      desc: "Walton pure copper electrical cable 2.5mm. For home wiring.",
      unitType: "meter" as const,
      minOrder: 50,
      rating: "4.6",
      reviewCount: 178,
    },
    {
      name: "Walton Switch Socket 13A White",
      category: 7,
      sub: 26, // Switches & Sockets
      price: "180.00",
      sale: null,
      stock: 800,
      brand: "Walton",
      desc: "Walton 13A switch socket. Modern design, safe and durable.",
      unitType: "piece" as const,
      minOrder: 5,
      rating: "4.4",
      reviewCount: 142,
    },
    {
      name: "Walton MCB 32A Single Pole",
      category: 7,
      sub: 27, // Circuit Breakers
      price: "280.00",
      sale: "249.00",
      stock: 600,
      brand: "Walton",
      desc: "Walton miniature circuit breaker 32A single pole. Electrical protection.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.7",
      reviewCount: 156,
    },
    {
      name: "Walton LED Bulb 12W Cool White",
      category: 7,
      sub: 28, // LED Lights
      price: "180.00",
      sale: null,
      stock: 1200,
      brand: "Walton",
      desc: "Walton LED bulb 12W cool white. Energy efficient, long-lasting.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.5",
      reviewCount: 203,
    },
  ];

  const products = productsList.map((p, index) => {
    const vendorForCategory = vendorRecords.find(
      (v) => v.categoryIndex === p.category,
    );
    return {
      id: crypto.randomUUID(),
      name: p.name,
      slug: p.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      description: p.desc,
      price: p.price,
      salePrice: p.sale,
      stockQuantity: p.stock,
      categoryId: categoryRecords[p.category].id,
      subcategoryId: subcategoryRecords[p.sub].id,
      vendorId: vendorForCategory!.id,
      brand: p.brand,
      status: "active" as const,
      unitType: p.unitType,
      minimumOrderQuantity: p.minOrder,
      rating: p.rating,
      reviewCount: p.reviewCount,
      thumbnailUrl: `https://images.unsplash.com/photo-${1500000000000 + index * 1000000}?w=500`,
    };
  });

  const productRecords = await db.insert(product).values(products).returning();
  console.log(`✅ Created ${productRecords.length} products`);

  // ===== PHASE 5: Seed Banners =====
  console.log("🎨 Seeding banners...");

  const banners = [
    {
      id: crypto.randomUUID(),
      title: "Grand Opening Sale",
      subtitle: "Get up to 50% off on all construction materials",
      imageUrl:
        "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200",
      linkUrl: "/products?onSale=true",
      linkText: "Shop Now",
      position: "hero" as const,
      displayOrder: 1,
      isActive: true,
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      title: "Build Your Dream",
      subtitle: "Quality materials at unbeatable prices",
      imageUrl:
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200",
      linkUrl: "/products",
      linkText: "Explore",
      position: "hero" as const,
      displayOrder: 2,
      isActive: true,
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      title: "Flash Sale!",
      subtitle: "Limited time offer",
      imageUrl:
        "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600",
      linkUrl: "/products?onSale=true",
      linkText: "Shop Now",
      position: "side_top" as const,
      displayOrder: 1,
      isActive: true,
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      title: "Top Brands",
      subtitle: "Explore our collection",
      imageUrl:
        "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=600",
      linkUrl: "/products",
      linkText: "View All",
      position: "side_bottom" as const,
      displayOrder: 1,
      isActive: true,
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  ];

  const bannerRecords = await db.insert(banner).values(banners).returning();
  console.log(`✅ Created ${bannerRecords.length} banners`);

  // ===== PHASE 6: Seed Featured Products =====
  console.log("⭐ Seeding featured products...");

  const featuredProducts = [
    // Deals (products with salePrice)
    {
      id: crypto.randomUUID(),
      productId: productRecords[10].id, // Confidence OPC
      sectionType: "deal" as const,
      displayOrder: 1,
      discountPercentage: "4",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[3].id, // BSRM 550W 16mm
      sectionType: "deal" as const,
      displayOrder: 2,
      discountPercentage: "2",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[8].id, // HB Concrete Blocks
      sectionType: "deal" as const,
      displayOrder: 3,
      discountPercentage: "9",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[14].id, // Sylhet Sand
      sectionType: "deal" as const,
      displayOrder: 4,
      discountPercentage: "9",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[18].id, // Berger Weather Coat
      sectionType: "deal" as const,
      displayOrder: 5,
      discountPercentage: "6",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },

    // Featured
    {
      id: crypto.randomUUID(),
      productId: productRecords[4].id, // BSRM Xtreme
      sectionType: "featured" as const,
      displayOrder: 1,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[12].id, // Confidence White Cement
      sectionType: "featured" as const,
      displayOrder: 2,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[22].id, // RAK Porcelain Tiles
      sectionType: "featured" as const,
      displayOrder: 3,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[29].id, // RFL Commode
      sectionType: "featured" as const,
      displayOrder: 4,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[20].id, // Berger Easy Clean
      sectionType: "featured" as const,
      displayOrder: 5,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },

    // Popular
    {
      id: crypto.randomUUID(),
      productId: productRecords[6].id, // HB Red Bricks 1st
      sectionType: "popular" as const,
      displayOrder: 1,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[0].id, // BSRM 500W 16mm
      sectionType: "popular" as const,
      displayOrder: 2,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[11].id, // Confidence PCC
      sectionType: "popular" as const,
      displayOrder: 3,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[28].id, // RFL UPVC Pipe
      sectionType: "popular" as const,
      displayOrder: 4,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: productRecords[33].id, // Walton LED Bulb (last product, index 33)
      sectionType: "popular" as const,
      displayOrder: 5,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
  ];

  await db.insert(featuredProduct).values(featuredProducts);
  console.log(`✅ Created ${featuredProducts.length} featured product entries`);

  // ===== PHASE 7: Create Demo Buyer User =====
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

  // ===== PHASE 8: Create Cart =====
  console.log("🛒 Creating cart with items...");

  const cartId = crypto.randomUUID();
  await db.insert(cart).values({
    id: cartId,
    userId: buyerUserId,
  });

  const cartItems = [
    {
      id: crypto.randomUUID(),
      cartId,
      productId: productRecords[10].id,
      quantity: 20,
      priceAtAdd: "500.00",
      salePriceAtAdd: "480.00",
    },
    {
      id: crypto.randomUUID(),
      cartId,
      productId: productRecords[6].id,
      quantity: 2000,
      priceAtAdd: "9.50",
      salePriceAtAdd: null,
    },
  ];

  await db.insert(cartItem).values(cartItems);
  console.log(`✅ Created cart with ${cartItems.length} items`);

  // ===== PHASE 9: Create Sample Order =====
  console.log("📦 Creating sample order...");

  const orderId = crypto.randomUUID();
  const orderNumber = "ORD-202602-00001";

  await db.insert(order).values({
    id: orderId,
    orderNumber,
    userId: buyerUserId,
    status: "delivered",
    subtotal: "9600.00",
    deliveryFee: "0.00",
    tax: "0.00",
    discount: "0.00",
    total: "9600.00",
    deliveryFullName: "Demo Buyer",
    deliveryPhoneNumber: "+8801711223344",
    deliveryAddressLine1: "456 Residential Road",
    deliveryAddressLine2: "Apt 3B",
    deliveryCity: "Dhaka",
    deliveryDistrict: "Dhaka",
    deliveryPostalCode: "1200",
    notes: "Please deliver before 5 PM",
    deliveredAt: new Date(),
  });

  const orderItems = [
    {
      id: crypto.randomUUID(),
      orderId,
      productId: productRecords[10].id,
      vendorId: vendorRecords[0].id,
      productName: productRecords[10].name,
      productSlug: productRecords[10].slug,
      thumbnailUrl: productRecords[10].thumbnailUrl,
      quantity: 20,
      unitPrice: "500.00",
      salePrice: "480.00",
      subtotal: "9600.00",
      status: "confirmed",
      stockReservedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      stockReleasedAt: new Date(),
    },
  ];

  await db.insert(orderItem).values(orderItems);

  const trackingEntries = [
    {
      id: crypto.randomUUID(),
      orderId,
      status: "pending" as const,
      notes: "Order placed",
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "payment_confirmed" as const,
      notes: "Payment verified",
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "processing" as const,
      notes: "Order is being prepared",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "shipped" as const,
      notes: "Order shipped via courier",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      id: crypto.randomUUID(),
      orderId,
      status: "delivered" as const,
      notes: "Successfully delivered",
      createdAt: new Date(),
    },
  ];

  await db.insert(orderTracking).values(trackingEntries);
  console.log(
    `✅ Created order with ${orderItems.length} items and ${trackingEntries.length} tracking entries`,
  );

  // ===== PHASE 10: Create Payment =====
  console.log("💳 Creating payment...");

  const paymentId = crypto.randomUUID();
  await db.insert(payment).values({
    id: paymentId,
    orderId,
    userId: buyerUserId,
    paymentMethod: "bkash",
    status: "completed",
    amount: "9600.00",
    refundedAmount: "0.00",
    transactionId: "BKASH-TXN-123456789",
    gatewayResponse: JSON.stringify({
      status: "success",
      message: "Payment completed",
    }),
    verifiedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    payerPhone: "+8801711223344",
  });

  console.log("✅ Created payment record");

  // ===== PHASE 11: Create Wishlist =====
  console.log("❤️  Creating wishlist items...");

  const wishlistItems = [
    {
      id: crypto.randomUUID(),
      userId: buyerUserId,
      productId: productRecords[4].id,
    },
    {
      id: crypto.randomUUID(),
      userId: buyerUserId,
      productId: productRecords[22].id,
    },
    {
      id: crypto.randomUUID(),
      userId: buyerUserId,
      productId: productRecords[29].id,
    },
  ];

  await db.insert(wishlist).values(wishlistItems);
  console.log(`✅ Created ${wishlistItems.length} wishlist items`);

  // ===== PHASE 12: Create Notifications =====
  console.log("🔔 Creating notifications...");

  const notifications = [
    {
      id: crypto.randomUUID(),
      userId: buyerUserId,
      type: "order_delivered" as const,
      status: "unread" as const,
      title: "Order Delivered",
      message: `Your order ${orderNumber} has been delivered successfully!`,
      resourceType: "order",
      resourceId: orderId,
      actionUrl: `/orders/${orderId}`,
    },
    {
      id: crypto.randomUUID(),
      userId: vendorRecords[0].id,
      type: "vendor_new_order" as const,
      status: "read" as const,
      title: "New Order Received",
      message: `You have received a new order ${orderNumber}`,
      resourceType: "order",
      resourceId: orderId,
      actionUrl: `/vendor/orders/${orderId}`,
      readAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  ];

  await db.insert(notification).values(notifications);
  console.log(`✅ Created ${notifications.length} notifications`);

  console.log("✨ Database seeding completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   • 8 Vendors (one per category)`);
  console.log(`   • 8 Categories`);
  console.log(`   • 29 Subcategories (all categories covered)`);
  console.log(
    `   • ${productRecords.length} Real Products (BSRM, HB, Confidence + more)`,
  );
  console.log(`   • ${bannerRecords.length} Banners`);
  console.log(`   • ${featuredProducts.length} Featured Products`);
}

// Only run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .catch((error) => {
      console.error("❌ Error seeding database:", error);
      process.exit(1);
    })
    .finally(() => {
      process.exit(0);
    });
}
