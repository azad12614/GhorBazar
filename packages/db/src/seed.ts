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
} from "./schema";

async function seed() {
  console.log("🌱 Starting database seeding...");

  // 0. Create a vendor user first
  console.log("👤 Creating vendor user...");

  const vendorUserId = crypto.randomUUID();
  const vendorAccountId = crypto.randomUUID();
  const vendorProfileId = crypto.randomUUID();

  // Create user with vendor role
  await db.insert(user).values({
    id: vendorUserId,
    name: "Demo Vendor",
    email: "vendor@ghorbazar.com",
    emailVerified: true,
    role: "vendor",
    termsAcceptedAt: new Date(),
  });

  // Create account for the vendor (credential-based)
  await db.insert(account).values({
    id: vendorAccountId,
    accountId: vendorUserId,
    providerId: "credential",
    userId: vendorUserId,
    password: "$2a$10$dummyhash", // This is a dummy hash
  });

  // Create vendor profile
  await db.insert(vendorProfile).values({
    id: vendorProfileId,
    userId: vendorUserId,
    businessName: "GhorBazar Construction Supplies",
    contactPhone: "+8801700000000",
    contactAddress: "123 Construction Ave, Dhaka",
    verificationStatus: "verified",
  });

  console.log(`✅ Created vendor user`);

  const vendorId = vendorUserId;

  // 1. Seed Categories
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

  // 2. Seed Subcategories
  console.log("📂 Seeding subcategories...");

  const subcategories = [
    // Cement & Concrete
    {
      id: crypto.randomUUID(),
      name: "Portland Cement",
      slug: "portland-cement",
      categoryId: categoryRecords[0].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Ready Mix Concrete",
      slug: "ready-mix-concrete",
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

    // Bricks & Blocks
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

    // Steel & Iron
    {
      id: crypto.randomUUID(),
      name: "TMT Bars",
      slug: "tmt-bars",
      categoryId: categoryRecords[2].id,
      displayOrder: 1,
    },
    {
      id: crypto.randomUUID(),
      name: "Steel Angles",
      slug: "steel-angles",
      categoryId: categoryRecords[2].id,
      displayOrder: 2,
    },
    {
      id: crypto.randomUUID(),
      name: "MS Pipes",
      slug: "ms-pipes",
      categoryId: categoryRecords[2].id,
      displayOrder: 3,
    },
  ];

  const subcategoryRecords = await db
    .insert(subcategory)
    .values(subcategories)
    .returning();
  console.log(`✅ Created ${subcategoryRecords.length} subcategories`);

  // 3. Seed Products
  console.log("📦 Seeding products...");

  const productsList = [
    // Cement Products (0-2)
    {
      name: "Shah Cement 50kg Bag",
      category: 0,
      sub: 0,
      price: "450.00",
      sale: "420.00",
      stock: 500,
      brand: "Shah Cement",
      desc: "Premium quality Portland cement for all construction needs. High strength and durability.",
    },
    {
      name: "Holcim Cement 50kg",
      category: 0,
      sub: 0,
      price: "480.00",
      sale: null,
      stock: 300,
      brand: "Holcim",
      desc: "International standard cement with superior bonding strength.",
    },
    {
      name: "White Cement Premium 25kg",
      category: 0,
      sub: 2,
      price: "850.00",
      sale: "799.00",
      stock: 150,
      brand: "Birla",
      desc: "Ultra white cement for finishing and decorative work.",
    },

    // Bricks (3-4)
    {
      name: "First Class Red Bricks (1000 pcs)",
      category: 1,
      sub: 3,
      price: "8500.00",
      sale: "8000.00",
      stock: 50,
      brand: "Local",
      desc: "High quality red bricks for wall construction. Standard size.",
    },
    {
      name: "Concrete Blocks 6 inch (100 pcs)",
      category: 1,
      sub: 4,
      price: "4500.00",
      sale: null,
      stock: 200,
      brand: "ACI",
      desc: "Durable concrete blocks for partition walls.",
    },

    // Steel (5-7)
    {
      name: "BSRM TMT Bar 16mm (Per Ton)",
      category: 2,
      sub: 6,
      price: "75000.00",
      sale: "72000.00",
      stock: 100,
      brand: "BSRM",
      desc: "Grade 500W TMT reinforcement bars. Earthquake resistant.",
    },
    {
      name: "GPH Ispat TMT Bar 12mm (Per Ton)",
      category: 2,
      sub: 6,
      price: "68000.00",
      sale: null,
      stock: 80,
      brand: "GPH Ispat",
      desc: "High tensile strength steel bars for construction.",
    },
    {
      name: "MS Angle 50x50x6mm (Per Piece)",
      category: 2,
      sub: 7,
      price: "850.00",
      sale: "799.00",
      stock: 250,
      brand: "KSRM",
      desc: "Mild steel angle for structural support.",
    },

    // Sand (8-9)
    {
      name: "Sylhet Sand (Per Cubic Feet)",
      category: 3,
      sub: null,
      price: "55.00",
      sale: "50.00",
      stock: 5000,
      brand: null,
      desc: "Fine quality river sand for plastering and concrete work.",
    },
    {
      name: "Stone Chips 20mm (Per Cubic Feet)",
      category: 3,
      sub: null,
      price: "48.00",
      sale: null,
      stock: 3000,
      brand: null,
      desc: "Crushed stone aggregate for concrete mixing.",
    },

    // Paint (10-11)
    {
      name: "Berger Weather Coat 20L White",
      category: 4,
      sub: null,
      price: "8500.00",
      sale: "7999.00",
      stock: 120,
      brand: "Berger",
      desc: "Premium exterior emulsion paint. Weather resistant.",
    },
    {
      name: "Asian Paints Apcolite 20L",
      category: 4,
      sub: null,
      price: "7800.00",
      sale: null,
      stock: 90,
      brand: "Asian Paints",
      desc: "Premium interior emulsion with smooth finish.",
    },

    // Tiles (12-13)
    {
      name: "RAK Ceramics Floor Tiles 600x600mm",
      category: 5,
      sub: null,
      price: "450.00",
      sale: "399.00",
      stock: 500,
      brand: "RAK Ceramics",
      desc: "Premium porcelain floor tiles. Non-slip surface.",
    },
    {
      name: "Somany Wall Tiles 300x450mm",
      category: 5,
      sub: null,
      price: "280.00",
      sale: null,
      stock: 800,
      brand: "Somany",
      desc: "Glossy finish wall tiles for bathroom and kitchen.",
    },

    // Plumbing (14-15)
    {
      name: "UPVC Pipe 2 inch (Per Piece 10ft)",
      category: 6,
      sub: null,
      price: "320.00",
      sale: "299.00",
      stock: 600,
      brand: "RFL",
      desc: "Schedule 40 UPVC water supply pipe.",
    },
    {
      name: "Parex Commode Set White",
      category: 6,
      sub: null,
      price: "12500.00",
      sale: "11999.00",
      stock: 45,
      brand: "Parex",
      desc: "European style wall hung commode with soft close seat.",
    },

    // Electrical (16-17)
    {
      name: "Walton Cable 2.5mm (Per Meter)",
      category: 7,
      sub: null,
      price: "45.00",
      sale: null,
      stock: 2000,
      brand: "Walton",
      desc: "Copper electrical cable for home wiring.",
    },
    {
      name: "Singer MCB 32A Single Pole",
      category: 7,
      sub: null,
      price: "280.00",
      sale: "249.00",
      stock: 350,
      brand: "Singer",
      desc: "Miniature circuit breaker for electrical protection.",
    },
  ];

  const products = productsList.map((p) => ({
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
    subcategoryId: p.sub !== null ? subcategoryRecords[p.sub].id : null,
    vendorId,
    brand: p.brand,
    status: "active" as const,
    thumbnailUrl: `https://images.unsplash.com/photo-${Math.floor(1500000000000 + Math.random() * 100000000000)}?w=500`,
  }));

  const productRecords = await db.insert(product).values(products).returning();
  console.log(`✅ Created ${productRecords.length} products`);

  // 4. Seed Banners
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
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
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

  // 5. Seed Featured Products
  console.log("⭐ Seeding featured products...");

  const featuredProducts = [
    // Deals
    {
      productId: productRecords[0].id,
      sectionType: "deal" as const,
      displayOrder: 1,
      discountPercentage: "7",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      productId: productRecords[2].id,
      sectionType: "deal" as const,
      displayOrder: 2,
      discountPercentage: "6",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      productId: productRecords[5].id,
      sectionType: "deal" as const,
      displayOrder: 3,
      discountPercentage: "4",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      productId: productRecords[10].id,
      sectionType: "deal" as const,
      displayOrder: 4,
      discountPercentage: "6",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      productId: productRecords[12].id,
      sectionType: "deal" as const,
      displayOrder: 5,
      discountPercentage: "11",
      dealEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
    },

    // Featured
    {
      productId: productRecords[1].id,
      sectionType: "featured" as const,
      displayOrder: 1,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[6].id,
      sectionType: "featured" as const,
      displayOrder: 2,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[11].id,
      sectionType: "featured" as const,
      displayOrder: 3,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[13].id,
      sectionType: "featured" as const,
      displayOrder: 4,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[15].id,
      sectionType: "featured" as const,
      displayOrder: 5,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },

    // Popular
    {
      productId: productRecords[3].id,
      sectionType: "popular" as const,
      displayOrder: 1,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[7].id,
      sectionType: "popular" as const,
      displayOrder: 2,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[9].id,
      sectionType: "popular" as const,
      displayOrder: 3,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[14].id,
      sectionType: "popular" as const,
      displayOrder: 4,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      productId: productRecords[17].id,
      sectionType: "popular" as const,
      displayOrder: 5,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
  ];

  await db.insert(featuredProduct).values(featuredProducts);
  console.log(`✅ Created ${featuredProducts.length} featured product entries`);

  console.log("✨ Database seeding completed successfully!");
}

seed()
  .catch((error) => {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
