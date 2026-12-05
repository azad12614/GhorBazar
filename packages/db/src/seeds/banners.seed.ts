import type { product } from "../schema";
import { db } from "../index";
import { banner, featuredProduct } from "../schema";
import { seedRecord } from "./seed-record";

// A deal needs an end date. One year keeps the demo filled.
const demoDealEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

export async function seedBanners(
  productRecords: (typeof product.$inferSelect)[],
) {
  console.log("🎨 Seeding banners...");

  const banners = [
    // Hero Banners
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
      endsAt: null, // demo banners never expire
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
      endsAt: null, // demo banners never expire
    },
    {
      id: crypto.randomUUID(),
      title: "Premium Steel & Iron",
      subtitle: "BSRM TMT Bars - Earthquake Resistant",
      imageUrl:
        "https://bsrm.com/wp-content/uploads/2022/08/birds-eye-view-of-BSRMSML.jpg",
      linkUrl: "/products?category=steel-iron",
      linkText: "View Collection",
      position: "hero" as const,
      displayOrder: 3,
      isActive: true,
      startsAt: new Date(),
      endsAt: null, // demo banners never expire
    },
    {
      id: crypto.randomUUID(),
      title: "Confidence Cement",
      subtitle: "Superior Strength & Durability - 50kg Bags",
      imageUrl:
        "https://confidencecement.com.bd/wp-content/uploads/2021/01/opc-1.jpg",
      linkUrl: "/products?category=cement-concrete",
      linkText: "Order Now",
      position: "hero" as const,
      displayOrder: 4,
      isActive: true,
      startsAt: new Date(),
      endsAt: null, // demo banners never expire
    },

    // Side Banners - Top
    {
      id: crypto.randomUUID(),
      title: "Flash Sale!",
      subtitle: "Limited time offer on bricks",
      imageUrl:
        "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600",
      linkUrl: "/products?onSale=true",
      linkText: "Shop Now",
      position: "side_top" as const,
      displayOrder: 1,
      isActive: true,
      startsAt: new Date(),
      endsAt: null, // demo banners never expire
    },
    {
      id: crypto.randomUUID(),
      title: "Berger Paints",
      subtitle: "Weather resistant coating",
      imageUrl:
        "https://5.imimg.com/data5/MI/BZ/MP/SELLER-4029977/berger-weather-coat-smooth-paint-500x500.jpg",
      linkUrl: "/products?brand=Berger",
      linkText: "Explore",
      position: "side_top" as const,
      displayOrder: 2,
      isActive: true,
      startsAt: new Date(),
      endsAt: null, // demo banners never expire
    },

    // Side Banners - Bottom
    {
      id: crypto.randomUUID(),
      title: "Top Brands",
      subtitle: "RAK Ceramics - Premium Tiles",
      imageUrl:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF65-5G741xKMUig-cZDLSi5iIwueHQOh45A&s",
      linkUrl: "/products?brand=RAK",
      linkText: "View All",
      position: "side_bottom" as const,
      displayOrder: 1,
      isActive: true,
      startsAt: new Date(),
      endsAt: null, // demo banners never expire
    },
    {
      id: crypto.randomUUID(),
      title: "RFL Plumbing",
      subtitle: "Complete water solutions",
      imageUrl:
        "https://rflexclusivebd.com/images/detailed/92/0256006_plastic-high-commode.jpeg",
      linkUrl: "/products?brand=RFL",
      linkText: "Shop Now",
      position: "side_bottom" as const,
      displayOrder: 2,
      isActive: true,
      startsAt: new Date(),
      endsAt: null, // demo banners never expire
    },
  ];

  const bannerRecords = await db.insert(banner).values(banners).returning();
  console.log(
    `✅ Created ${bannerRecords.length} banners (${banners.filter((b) => b.position === "hero").length} hero, ${banners.filter((b) => b.position === "side_top").length} side top, ${banners.filter((b) => b.position === "side_bottom").length} side bottom)`,
  );

  console.log("⭐ Seeding featured products...");

  const featuredProducts = [
    // Deals (products with sale prices)
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 4).id,
      sectionType: "deal" as const,
      displayOrder: 1,
      discountPercentage: "4",
      dealEndsAt: demoDealEnd,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 3).id,
      sectionType: "deal" as const,
      displayOrder: 2,
      discountPercentage: "9",
      dealEndsAt: demoDealEnd,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 6).id,
      sectionType: "deal" as const,
      displayOrder: 3,
      discountPercentage: "9",
      dealEndsAt: demoDealEnd,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 8).id,
      sectionType: "deal" as const,
      displayOrder: 4,
      discountPercentage: "6",
      dealEndsAt: demoDealEnd,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 10).id,
      sectionType: "deal" as const,
      displayOrder: 5,
      discountPercentage: "11",
      dealEndsAt: demoDealEnd,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 12).id,
      sectionType: "deal" as const,
      displayOrder: 6,
      discountPercentage: "6",
      dealEndsAt: demoDealEnd,
      isActive: true,
    },

    // Featured (top products)
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 0).id,
      sectionType: "featured" as const,
      displayOrder: 1,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 1).id,
      sectionType: "featured" as const,
      displayOrder: 2,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 5).id,
      sectionType: "featured" as const,
      displayOrder: 3,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 9).id,
      sectionType: "featured" as const,
      displayOrder: 4,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 11).id,
      sectionType: "featured" as const,
      displayOrder: 5,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 13).id,
      sectionType: "featured" as const,
      displayOrder: 6,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },

    // Popular (best sellers)
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 2).id,
      sectionType: "popular" as const,
      displayOrder: 1,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 4).id,
      sectionType: "popular" as const,
      displayOrder: 2,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 7).id,
      sectionType: "popular" as const,
      displayOrder: 3,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 10).id,
      sectionType: "popular" as const,
      displayOrder: 4,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 12).id,
      sectionType: "popular" as const,
      displayOrder: 5,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
    {
      id: crypto.randomUUID(),
      productId: seedRecord(productRecords, 15).id,
      sectionType: "popular" as const,
      displayOrder: 6,
      discountPercentage: null,
      dealEndsAt: null,
      isActive: true,
    },
  ];

  await db
    .insert(featuredProduct)
    .values(featuredProducts.filter((f) => f.productId));
  console.log(
    `✅ Created ${featuredProducts.filter((f) => f.productId).length} featured products (${featuredProducts.filter((f) => f.sectionType === "deal" && f.productId).length} deals, ${featuredProducts.filter((f) => f.sectionType === "featured" && f.productId).length} featured, ${featuredProducts.filter((f) => f.sectionType === "popular" && f.productId).length} popular)`,
  );

  return bannerRecords;
}
