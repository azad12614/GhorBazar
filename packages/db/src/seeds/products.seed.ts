import { db } from "../index";
import { product } from "../schema";

interface SeedContext {
  categories: any[];
  subcategories: any[];
  vendors: any[];
}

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
        "https://bsrm.com/wp-content/uploads/2022/08/birds-eye-view-of-BSRMSML.jpg",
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
        "https://bsrm.com/wp-content/uploads/2022/08/birds-eye-view-of-BSRMSML.jpg",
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
      thumbnail: "https://images.unsplash.com/photo-1500015000000?w=500",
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
      thumbnail: "https://images.unsplash.com/photo-1500019000000?w=500",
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
      thumbnail: "https://images.unsplash.com/photo-1500026000000?w=500",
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
      thumbnail: "https://images.unsplash.com/photo-1500030000000?w=500",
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
      thumbnail: "https://images.unsplash.com/photo-1500033000000?w=500",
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
      categoryId: categoryRecords[p.category].id,
      subcategoryId: subcategoryRecords[p.sub].id,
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
