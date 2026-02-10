import { db } from "../index";
import { category, subcategory } from "../schema";

export async function seedCategories() {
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

  return { categories: categoryRecords, subcategories: subcategoryRecords };
}
