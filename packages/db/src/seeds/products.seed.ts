import type { category, subcategory } from "../schema";
import type { VendorSeed } from "./vendors.seed";
import { db } from "../index";
import { product } from "../schema";
import { seedRecord } from "./seed-record";

type SeedContext = {
  categories: (typeof category.$inferSelect)[];
  subcategories: (typeof subcategory.$inferSelect)[];
  vendors: VendorSeed[];
};

export async function seedProducts(context: SeedContext) {
  console.log("📦 Seeding products...");

  const {
    categories: categoryRecords,
    subcategories: subcategoryRecords,
    vendors: vendorRecords,
  } = context;

  const productsList = [
    // BSRM Steel Products (Real URLs)
    {
      name: "BSRM 500W TMT Bar 16mm",
      category: 2,
      sub: 7,
      price: "93500.00",
      sale: null,
      stock: 100,
      brand: "BSRM",
      desc: "BSRM 500W Grade TMT reinforcement bars 16mm. Earthquake resistant, high strength.",
      unitType: "ton" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 42,
      thumbnail:
        "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=500",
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
      thumbnail:
        "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=500",
    },

    // HB Bricks (Real URLs)
    {
      name: "HB Red Bricks 1st Class",
      category: 1,
      sub: 4,
      price: "10.00",
      sale: "9.50",
      stock: 10000,
      brand: "HB",
      desc: "HB premium 1st class red bricks. Standard size, high compressive strength.",
      unitType: "piece" as const,
      minOrder: 1000,
      rating: "4.5",
      reviewCount: 156,
      thumbnail:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTkfRB-40QNbRG2gaeJT6V73TZd_EI7RYqDg&s",
    },
    {
      name: "HB Concrete Blocks 6 inch",
      category: 1,
      sub: 5,
      price: "35.00",
      sale: "32.00",
      stock: 5000,
      brand: "HB",
      desc: "HB 6 inch concrete blocks. Ideal for partition walls.",
      unitType: "piece" as const,
      minOrder: 100,
      rating: "4.4",
      reviewCount: 45,
      thumbnail:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTkfRB-40QNbRG2gaeJT6V73TZd_EI7RYqDg&s",
    },

    // Confidence Cement (Real URLs)
    {
      name: "Confidence OPC 50kg Bag",
      category: 0,
      sub: 0,
      price: "500.00",
      sale: "480.00",
      stock: 1000,
      brand: "Confidence",
      desc: "Confidence Ordinary Portland Cement 50kg. Superior strength and durability.",
      unitType: "bag" as const,
      minOrder: 10,
      rating: "4.7",
      reviewCount: 234,
      thumbnail:
        "https://confidencecement.com.bd/wp-content/uploads/2021/01/opc-1.jpg",
    },
    {
      name: "Confidence PCC 50kg Bag",
      category: 0,
      sub: 1,
      price: "520.00",
      sale: null,
      stock: 800,
      brand: "Confidence",
      desc: "Confidence Portland Composite Cement 50kg. Eco-friendly and strong.",
      unitType: "bag" as const,
      minOrder: 10,
      rating: "4.6",
      reviewCount: 187,
      thumbnail:
        "https://mir-s3-cdn-cf.behance.net/project_modules/1400/fcadfe190782169.65c0d3554e1ea.png",
    },

    // Sand & Aggregates (Real URLs)
    {
      name: "Sylhet River Sand Fine",
      category: 3,
      sub: 9,
      price: "55.00",
      sale: "50.00",
      stock: 10000,
      brand: null,
      desc: "Premium quality Sylhet river sand. Ideal for plastering and concrete.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.5",
      reviewCount: 128,
      thumbnail:
        "https://circleinteriorltd.com/wp-content/uploads/2024/01/Sylhet-sand.jpg",
    },
    {
      name: "Stone Chips 20mm",
      category: 3,
      sub: 10,
      price: "48.00",
      sale: null,
      stock: 8000,
      brand: null,
      desc: "20mm crushed stone chips. For concrete mixing and foundation work.",
      unitType: "cft" as const,
      minOrder: 100,
      rating: "4.3",
      reviewCount: 95,
      thumbnail:
        "https://images.unsplash.com/photo-1527847263472-aa5338d178b8?w=500",
    },

    // Berger Paints (Real URLs)
    {
      name: "Berger Weather Coat 20L White",
      category: 4,
      sub: 13,
      price: "8500.00",
      sale: "7999.00",
      stock: 150,
      brand: "Berger",
      desc: "Berger Weather Coat exterior emulsion 20L. Weather resistant, long-lasting.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 143,
      thumbnail:
        "https://5.imimg.com/data5/MI/BZ/MP/SELLER-4029977/berger-weather-coat-smooth-paint-500x500.jpg",
    },
    {
      name: "Berger Easy Clean 20L",
      category: 4,
      sub: 14,
      price: "7200.00",
      sale: null,
      stock: 180,
      brand: "Berger",
      desc: "Berger Easy Clean interior emulsion 20L. Stain resistant, smooth finish.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.7",
      reviewCount: 118,
      thumbnail:
        "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500",
    },

    // RAK Ceramics (Real URLs)
    {
      name: "RAK Porcelain Floor Tiles 600x600mm",
      category: 5,
      sub: 17,
      price: "450.00",
      sale: "399.00",
      stock: 2000,
      brand: "RAK Ceramics",
      desc: "RAK premium porcelain floor tiles 600x600mm. Non-slip, durable.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.9",
      reviewCount: 201,
      thumbnail:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF65-5G741xKMUig-cZDLSi5iIwueHQOh45A&s",
    },
    {
      name: "RAK Vitrified Tiles 800x800mm",
      category: 5,
      sub: 18,
      price: "680.00",
      sale: null,
      stock: 1500,
      brand: "RAK Ceramics",
      desc: "RAK vitrified tiles 800x800mm. High gloss finish, low water absorption.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.8",
      reviewCount: 156,
      thumbnail:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF65-5G741xKMUig-cZDLSi5iIwueHQOh45A&s",
    },

    // RFL Plumbing (Real URLs)
    {
      name: "RFL UPVC Pipe 2 inch x 10ft",
      category: 6,
      sub: 21,
      price: "320.00",
      sale: "299.00",
      stock: 1000,
      brand: "RFL",
      desc: "RFL UPVC water supply pipe 2 inch, 10 feet length. Schedule 40.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.7",
      reviewCount: 189,
      thumbnail:
        "https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=500",
    },
    {
      name: "RFL Commode Set White",
      category: 6,
      sub: 23,
      price: "12500.00",
      sale: "11999.00",
      stock: 80,
      brand: "RFL",
      desc: "RFL European style wall hung commode with soft close seat.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 95,
      thumbnail:
        "https://rflexclusivebd.com/images/detailed/92/0256006_plastic-high-commode.jpeg",
    },

    // Walton Electrical (Real URLs)
    {
      name: "Walton Copper Cable 2.5mm per meter",
      category: 7,
      sub: 25,
      price: "45.00",
      sale: null,
      stock: 5000,
      brand: "Walton",
      desc: "Walton pure copper electrical cable 2.5mm. For home wiring.",
      unitType: "meter" as const,
      minOrder: 50,
      rating: "4.6",
      reviewCount: 178,
      thumbnail:
        "https://images.unsplash.com/photo-1473186578172-c141e6798cf4?w=500",
    },
    {
      name: "Walton LED Bulb 12W Cool White",
      category: 7,
      sub: 28,
      price: "180.00",
      sale: null,
      stock: 1200,
      brand: "Walton",
      desc: "Walton LED bulb 12W cool white. Energy efficient, long-lasting.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.5",
      reviewCount: 203,
      thumbnail:
        "https://images.unsplash.com/photo-1550985616-10810253b84d?w=500",
    },

    // Stella Sanitary Products
    {
      name: "Stella One Piece Commode ST-100",
      category: 6,
      sub: 23,
      price: "18500.00",
      sale: "17999.00",
      stock: 45,
      brand: "Stella",
      desc: "Stella premium one-piece commode with soft-close seat. Dual flush system, water-saving design.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.9",
      reviewCount: 87,
      thumbnail:
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=500",
    },
    {
      name: "Stella Wall Mixer ST-205",
      category: 6,
      sub: 22,
      price: "4500.00",
      sale: "4200.00",
      stock: 120,
      brand: "Stella",
      desc: "Stella brass wall mixer with single lever control. Chrome finish, long-lasting.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.7",
      reviewCount: 64,
      thumbnail:
        "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=500",
    },
    {
      name: "Stella Basin Mixer ST-310",
      category: 6,
      sub: 22,
      price: "3800.00",
      sale: null,
      stock: 90,
      brand: "Stella",
      desc: "Stella premium basin mixer with aerator. Water-saving, elegant design.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 52,
      thumbnail:
        "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=500",
    },

    // Adhunik Metal Products
    {
      name: "SS Window Grill Design 001",
      category: 2,
      sub: 8,
      price: "2500.00",
      sale: null,
      stock: 50,
      brand: "Adhunik",
      desc: "Stainless steel window grill with powder-coated finish. Corrosion-resistant, ideal for Bangladesh humid climate. Customizable design.",
      unitType: "sqft" as const,
      minOrder: 10,
      rating: "4.9",
      reviewCount: 42,
      thumbnail:
        "https://images.unsplash.com/photo-1565008576549-57569a49371d?w=500",
    },
    {
      name: "SS Stair Railing Model 022",
      category: 2,
      sub: 8,
      price: "3200.00",
      sale: "3000.00",
      stock: 30,
      brand: "Adhunik",
      desc: "Premium stainless steel stair railing with modern design. CNC laser cut precision, rust-proof. Price per running meter.",
      unitType: "meter" as const,
      minOrder: 5,
      rating: "4.8",
      reviewCount: 35,
      thumbnail:
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500",
    },
    {
      name: "SS Main Gate Design 005",
      category: 2,
      sub: 8,
      price: "85000.00",
      sale: null,
      stock: 8,
      brand: "Adhunik",
      desc: "Stainless steel main gate with intricate design. High-grade steel, powder-coated for superior durability.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "5.0",
      reviewCount: 18,
      thumbnail:
        "https://images.unsplash.com/photo-1565008576549-57569a49371d?w=500",
    },

    // Shah Cement Products
    {
      name: "Shah OPC Cement 50kg",
      category: 0,
      sub: 0,
      price: "495.00",
      sale: "475.00",
      stock: 1500,
      brand: "Shah Cement",
      desc: "Shah Ordinary Portland Cement 50kg bag. High compressive strength, premium quality.",
      unitType: "bag" as const,
      minOrder: 10,
      rating: "4.7",
      reviewCount: 312,
      thumbnail:
        "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=500",
    },
    {
      name: "Shah PCC Cement 50kg",
      category: 0,
      sub: 1,
      price: "515.00",
      sale: null,
      stock: 1200,
      brand: "Shah Cement",
      desc: "Shah Portland Composite Cement 50kg. Eco-friendly, suitable for all construction work.",
      unitType: "bag" as const,
      minOrder: 10,
      rating: "4.6",
      reviewCount: 245,
      thumbnail:
        "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=500",
    },

    // ACI Bricks
    {
      name: "ACI Auto Bricks 1st Class",
      category: 1,
      sub: 4,
      price: "11.00",
      sale: "10.50",
      stock: 15000,
      brand: "ACI",
      desc: "ACI premium auto bricks 1st class. Uniform size, high strength, ideal for construction.",
      unitType: "piece" as const,
      minOrder: 1000,
      rating: "4.6",
      reviewCount: 189,
      thumbnail:
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=500",
    },
    {
      name: "ACI Concrete Hollow Blocks 4 inch",
      category: 1,
      sub: 5,
      price: "30.00",
      sale: null,
      stock: 8000,
      brand: "ACI",
      desc: "ACI hollow concrete blocks 4 inch. Lightweight, thermal insulation, soundproof.",
      unitType: "piece" as const,
      minOrder: 100,
      rating: "4.5",
      reviewCount: 76,
      thumbnail:
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500",
    },

    // Asian Paints
    {
      name: "Asian Paints Apex Weather Proof 20L",
      category: 4,
      sub: 13,
      price: "9200.00",
      sale: "8799.00",
      stock: 120,
      brand: "Asian Paints",
      desc: "Asian Paints Apex exterior emulsion 20L. All-weather protection, fade-resistant.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.9",
      reviewCount: 167,
      thumbnail:
        "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500",
    },
    {
      name: "Asian Paints Royale Luxury 20L",
      category: 4,
      sub: 14,
      price: "8500.00",
      sale: null,
      stock: 95,
      brand: "Asian Paints",
      desc: "Asian Paints Royale interior luxury emulsion 20L. Rich finish, washable.",
      unitType: "piece" as const,
      minOrder: 1,
      rating: "4.8",
      reviewCount: 134,
      thumbnail:
        "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500",
    },

    // Akij Ceramics
    {
      name: "Akij Vitrified Tiles 600x600mm Dark Grey",
      category: 5,
      sub: 18,
      price: "420.00",
      sale: "395.00",
      stock: 2500,
      brand: "Akij",
      desc: "Akij premium vitrified tiles 600x600mm dark grey. Polished finish, anti-slip.",
      unitType: "piece" as const,
      minOrder: 10,
      rating: "4.7",
      reviewCount: 145,
      thumbnail:
        "https://images.unsplash.com/photo-1615971677499-5467cbab01c0?w=500",
    },
    {
      name: "Akij Wall Tiles 300x450mm White Glossy",
      category: 5,
      sub: 17,
      price: "180.00",
      sale: null,
      stock: 3000,
      brand: "Akij",
      desc: "Akij ceramic wall tiles 300x450mm white glossy. Perfect for bathroom and kitchen.",
      unitType: "piece" as const,
      minOrder: 20,
      rating: "4.6",
      reviewCount: 98,
      thumbnail:
        "https://images.unsplash.com/photo-1615971677499-5467cbab01c0?w=500",
    },

    // Bangladesh Cable Shilpa
    {
      name: "BCS Copper Cable 4mm Single Core",
      category: 7,
      sub: 25,
      price: "72.00",
      sale: "68.00",
      stock: 8000,
      brand: "BCS",
      desc: "BCS pure copper electrical cable 4mm single core. High conductivity, ISI certified.",
      unitType: "meter" as const,
      minOrder: 50,
      rating: "4.8",
      reviewCount: 234,
      thumbnail:
        "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500",
    },
    {
      name: "BCS MCB 32A Single Pole",
      category: 7,
      sub: 27,
      price: "420.00",
      sale: null,
      stock: 500,
      brand: "BCS",
      desc: "BCS miniature circuit breaker 32A single pole. Overload protection, reliable.",
      unitType: "piece" as const,
      minOrder: 5,
      rating: "4.7",
      reviewCount: 112,
      thumbnail:
        "https://images.unsplash.com/photo-1473186578172-c141e6798cf4?w=500",
    },
  ];

  const products = productsList.map((p) => {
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
      categoryId: seedRecord(categoryRecords, p.category).id,
      subcategoryId: seedRecord(subcategoryRecords, p.sub).id,
      vendorId: vendorForCategory!.id,
      brand: p.brand,
      status: "active" as const,
      unitType: p.unitType,
      minimumOrderQuantity: p.minOrder,
      rating: p.rating,
      reviewCount: p.reviewCount,
      thumbnailUrl: p.thumbnail,
    };
  });

  const productRecords = await db.insert(product).values(products).returning();
  console.log(`✅ Created ${productRecords.length} products`);

  return productRecords;
}
