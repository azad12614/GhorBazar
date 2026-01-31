import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/product-detail-page";

// Mock product data - REPLACE THIS when you have real database data
const getMockProduct = (slug: string) => {
  const mockProducts = {
    "cement-ultra-tech-50kg": {
      id: "1",
      name: "Cement Ultra Tech 50kg",
      slug: "cement-ultra-tech-50kg",
      description:
        "Premium quality Ordinary Portland Cement (OPC) from Ultra Tech. Ideal for all types of construction work including residential buildings, commercial complexes, and infrastructure projects.\n\nKey Features:\n• High strength and durability\n• Superior quality with consistent performance\n• Suitable for all types of construction\n• Meets all national and international standards\n• Recommended by top engineers and contractors",
      specifications:
        "• Weight: 50 kg per bag\n• Type: Ordinary Portland Cement (OPC) - 53 Grade\n• Compressive Strength: 53 MPa at 28 days\n• Setting Time: Initial - 30 minutes, Final - 600 minutes\n• Fineness: 225 m²/kg (minimum)\n• Packaging: HDPE bags with inner lining\n• Shelf Life: 3 months from date of manufacture\n• Storage: Store in dry place, away from moisture",
      brand: "Ultra Tech",
      price: "650",
      salePrice: "620",
      stockQuantity: 150,
      unitType: "bag",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&h=600&fit=crop",
      categoryId: "1",
      categoryName: "Cement & Binding Materials",
      categorySlug: "cement-binding-materials",
      subcategoryId: "1-1",
      subcategoryName: "OPC Cement",
      subcategorySlug: "opc-cement",
      vendorId: "vendor-1",
      vendorName: "Karim Ahmed",
      businessName: "Ahmed Hardware & Cement Depot",
      verificationStatus: "approved",
    },
    "steel-rod-10mm": {
      id: "2",
      name: "Steel Rod 10mm (Grade 60)",
      slug: "steel-rod-10mm",
      description:
        "High-quality deformed steel bars (TMT bars) manufactured using Thermo-Mechanically Treated process. Perfect for reinforcement in concrete structures.\n\nApplications:\n• Building construction\n• Bridge construction\n• Flyovers and metro projects\n• Industrial structures\n• High-rise buildings",
      specifications:
        "• Diameter: 10mm\n• Grade: Fe 500/500D (Grade 60)\n• Length: 12 meters per rod\n• Yield Strength: 500 MPa minimum\n• Elongation: 14.5% minimum\n• Manufacturing Process: TMT (Thermo-Mechanically Treated)\n• Surface: Ribbed/Deformed\n• Weight per meter: 0.617 kg\n• Corrosion Resistance: High",
      brand: "BSRM",
      price: "85",
      salePrice: null,
      stockQuantity: 500,
      unitType: "piece",
      minimumOrderQuantity: 10,
      thumbnailUrl: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=600&h=600&fit=crop",
      categoryId: "2",
      categoryName: "Steel & Reinforcement",
      categorySlug: "steel-reinforcement",
      subcategoryId: "2-1",
      subcategoryName: "TMT Bars",
      subcategorySlug: "tmt-bars",
      vendorId: "vendor-2",
      vendorName: "Rahim Construction Supply",
      businessName: "Rahim Steel & Iron Works",
      verificationStatus: "approved",
    },
    "red-brick-standard": {
      id: "3",
      name: "Red Brick (First Class)",
      slug: "red-brick-standard",
      description:
        "First class red clay bricks manufactured using traditional kiln methods. Perfect for wall construction, load-bearing structures, and aesthetic finishing work.\n\nQuality Features:\n• Made from high-quality clay\n• Uniform size and shape\n• High compressive strength\n• Excellent weather resistance\n• Low water absorption\n• Smooth finish on all sides",
      specifications:
        "• Standard Size: 9.5\" x 4.5\" x 3\" (240mm x 115mm x 75mm)\n• Color: Red/Burnt Red\n• Compressive Strength: 10 N/mm² (minimum)\n• Water Absorption: Less than 20%\n• Weight: 2.5-3.0 kg per brick\n• Density: 1600-1750 kg/m³\n• Firing Temperature: 900-1100°C\n• Class: First Class\n• Surface: Smooth, no cracks",
      brand: "Local Manufacturer",
      price: "12",
      salePrice: "11",
      stockQuantity: 5000,
      unitType: "piece",
      minimumOrderQuantity: 100,
      thumbnailUrl: "https://images.unsplash.com/photo-1615671524827-c1fe3973b648?w=600&h=600&fit=crop",
      categoryId: "3",
      categoryName: "Bricks & Blocks",
      categorySlug: "bricks-blocks",
      subcategoryId: null,
      subcategoryName: null,
      subcategorySlug: null,
      vendorId: "vendor-3",
      vendorName: "Nasreen Begum",
      businessName: "Begum Bricks & Building Materials",
      verificationStatus: "approved",
    },
    "asian-paints-apcolite-white-20l": {
      id: "4",
      name: "Asian Paints Apcolite - White 20L",
      slug: "asian-paints-apcolite-white-20l",
      description:
        "Premium quality emulsion paint from Asian Paints. Apcolite Premium Emulsion is a luxurious matt finish paint for interior walls and ceilings.\n\nKey Features:\n• Excellent coverage and smooth finish\n• Low odor and eco-friendly\n• Superior stain resistance\n• Washable and durable\n• Protects against fungal and algal growth",
      specifications:
        "• Volume: 20 Liters\n• Finish: Matt\n• Coverage: 140-160 sq.ft per liter (2 coats)\n• Drying Time: Surface dry in 30-40 minutes\n• Recoating Time: 4-6 hours\n• Thinner: Water\n• Application: Brush, Roller, or Spray\n• Shelf Life: 3 years from date of manufacture\n• Storage: Store in cool, dry place",
      brand: "Asian Paints",
      price: "4200",
      salePrice: "3780",
      stockQuantity: 80,
      unitType: "piece",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&h=600&fit=crop",
      categoryId: "4",
      categoryName: "Paint & Coating",
      categorySlug: "paint-coating",
      subcategoryId: "4-1",
      subcategoryName: "Wall Paint",
      subcategorySlug: "wall-paint",
      vendorId: "vendor-4",
      vendorName: "Rahim Paint Store",
      businessName: "Rahim Paints & Hardware",
      verificationStatus: "approved",
    },
    "vitrified-floor-tiles-2x2-ft-box-of-4": {
      id: "5",
      name: "Vitrified Floor Tiles 2x2 ft (Box of 4)",
      slug: "vitrified-floor-tiles-2x2-ft-box-of-4",
      description:
        "Premium vitrified tiles for flooring. These tiles are known for their durability, water resistance, and elegant finish.\n\nApplications:\n• Living rooms\n• Bedrooms\n• Kitchens\n• Bathrooms\n• Commercial spaces",
      specifications:
        "• Size: 2ft x 2ft (600mm x 600mm)\n• Quantity: 4 tiles per box\n• Coverage: 16 sq.ft per box\n• Thickness: 8-10mm\n• Finish: Glossy\n• Water Absorption: Less than 0.5%\n• Anti-slip: Yes\n• Weight: Approx 15-18 kg per box\n• Usage: Indoor flooring",
      brand: "RAK Ceramics",
      price: "850",
      salePrice: null,
      stockQuantity: 200,
      unitType: "box",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&h=600&fit=crop",
      categoryId: "5",
      categoryName: "Tiles & Flooring",
      categorySlug: "tiles-flooring",
      subcategoryId: null,
      subcategoryName: null,
      subcategorySlug: null,
      vendorId: "vendor-5",
      vendorName: "Karim Tiles",
      businessName: "Karim Tiles & Marble House",
      verificationStatus: "approved",
    },
    "ms-rod-12mm-per-kg": {
      id: "6",
      name: "MS Rod 12mm - Per Kg",
      slug: "ms-rod-12mm-per-kg",
      description:
        "Mild Steel rods for construction. Suitable for general construction work where high strength is not critical.\n\nApplications:\n• Residential buildings\n• Small structures\n• Boundary walls\n• Slabs and beams",
      specifications:
        "• Diameter: 12mm\n• Material: Mild Steel\n• Length: 12 meters per rod\n• Weight per meter: 0.89 kg\n• Grade: Mild Steel\n• Surface: Plain/Smooth\n• Tensile Strength: 410 MPa minimum\n• Usage: General construction",
      brand: "Local Manufacturer",
      price: "68",
      salePrice: "64",
      stockQuantity: 1500,
      unitType: "kg",
      minimumOrderQuantity: 10,
      thumbnailUrl: "https://images.unsplash.com/photo-1597466765990-64ad1c35dafc?w=600&h=600&fit=crop",
      categoryId: "2",
      categoryName: "Steel & Reinforcement",
      categorySlug: "steel-reinforcement",
      subcategoryId: "2-2",
      subcategoryName: "MS Rods",
      subcategorySlug: "ms-rods",
      vendorId: "vendor-2",
      vendorName: "Rahim Construction Supply",
      businessName: "Rahim Steel & Iron Works",
      verificationStatus: "approved",
    },
    "pvc-pipes-3-inch-10ft": {
      id: "7",
      name: "PVC Pipes 3 inch - 10ft",
      slug: "pvc-pipes-3-inch-10ft",
      description:
        "High-quality PVC pipes for plumbing and drainage systems. Resistant to corrosion and chemical damage.\n\nApplications:\n• Water supply lines\n• Drainage systems\n• Sewage systems\n• Irrigation\n• Underground piping",
      specifications:
        "• Diameter: 3 inches (75mm)\n• Length: 10 feet (3 meters)\n• Material: uPVC (Unplasticized Polyvinyl Chloride)\n• Pressure Rating: 4 kg/cm²\n• Wall Thickness: 2.2mm\n• Color: Grey/White\n• Standard: ISO 4422\n• Temperature Range: 0°C to 60°C\n• Joint Type: Solvent cement",
      brand: "Partex",
      price: "450",
      salePrice: null,
      stockQuantity: 300,
      unitType: "piece",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1590845947670-c009801ffa74?w=600&h=600&fit=crop",
      categoryId: "6",
      categoryName: "Plumbing & Sanitary",
      categorySlug: "plumbing-sanitary",
      subcategoryId: "6-1",
      subcategoryName: "PVC Pipes",
      subcategorySlug: "pvc-pipes",
      vendorId: "vendor-6",
      vendorName: "Hasan Plumbing",
      businessName: "Hasan Plumbing & Sanitary",
      verificationStatus: "approved",
    },
    "led-bulb-12w-pack-of-10": {
      id: "8",
      name: "LED Bulb 12W (Pack of 10)",
      slug: "led-bulb-12w-pack-of-10",
      description:
        "Energy-efficient LED bulbs. Save up to 80% on electricity bills compared to traditional bulbs.\n\nFeatures:\n• Long lifespan (25,000+ hours)\n• Instant brightness\n• Cool white light\n• Mercury-free\n• Eco-friendly",
      specifications:
        "• Wattage: 12W\n• Equivalent: 100W incandescent\n• Lumens: 1200 lm\n• Color Temperature: 6500K (Cool White)\n• Base Type: B22 (Bayonet)\n• Voltage: 220-240V AC\n• Lifespan: 25,000 hours\n• Beam Angle: 270°\n• Quantity: 10 bulbs per pack\n• Warranty: 1 year",
      brand: "RFL",
      price: "1200",
      salePrice: "960",
      stockQuantity: 120,
      unitType: "pack",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1550985543-49bee3167284?w=600&h=600&fit=crop",
      categoryId: "7",
      categoryName: "Electrical & Wiring",
      categorySlug: "electrical-wiring",
      subcategoryId: "7-3",
      subcategoryName: "LED Lights",
      subcategorySlug: "led-lights",
      vendorId: "vendor-7",
      vendorName: "Salam Electronics",
      businessName: "Salam Electrical Store",
      verificationStatus: "approved",
    },
    "solid-wood-door-7ft-x-3ft": {
      id: "9",
      name: "Solid Wood Door - 7ft x 3ft",
      slug: "solid-wood-door-7ft-x-3ft",
      description:
        "Premium quality solid wood door made from seasoned wood. Perfect for main entrance or bedroom doors.\n\nFeatures:\n• Made from solid wood\n• Termite resistant treatment\n• Smooth finish\n• Elegant design\n• Durable and long-lasting",
      specifications:
        "• Height: 7 feet (2134mm)\n• Width: 3 feet (914mm)\n• Thickness: 40mm\n• Material: Solid Shisham/Teak wood\n• Finish: Polished/Unpolished (customizable)\n• Weight: Approx 45-50 kg\n• Design: Panel design with carved details\n• Frame: Included\n• Hardware: Hinges and handles sold separately\n• Installation: Professional installation recommended",
      brand: "Local Carpenter",
      price: "12500",
      salePrice: null,
      stockQuantity: 25,
      unitType: "piece",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&h=600&fit=crop",
      categoryId: "8",
      categoryName: "Doors & Windows",
      categorySlug: "doors-windows",
      subcategoryId: "8-1",
      subcategoryName: "Wooden Doors",
      subcategorySlug: "wooden-doors",
      vendorId: "vendor-8",
      vendorName: "Habib Furniture",
      businessName: "Habib Furniture & Woodworks",
      verificationStatus: "approved",
    },
    "power-drill-machine-13mm": {
      id: "10",
      name: "Power Drill Machine 13mm",
      slug: "power-drill-machine-13mm",
      description:
        "Heavy-duty power drill machine for professional and home use. Suitable for drilling in wood, metal, and concrete.\n\nFeatures:\n• Variable speed control\n• Reverse function\n• Ergonomic grip\n• Keyless chuck\n• Comes with drill bits set",
      specifications:
        "• Chuck Size: 13mm\n• Power: 650W\n• No-load Speed: 0-3000 RPM\n• Voltage: 220-240V\n• Cable Length: 3 meters\n• Weight: 1.8 kg\n• Max Drilling Capacity: Wood 25mm, Steel 13mm, Concrete 16mm\n• Features: Variable speed, Reverse, LED light\n• Accessories: 6 drill bits included\n• Warranty: 1 year",
      brand: "Bosch",
      price: "3500",
      salePrice: "2800",
      stockQuantity: 45,
      unitType: "piece",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&h=600&fit=crop",
      categoryId: "9",
      categoryName: "Hardware & Tools",
      categorySlug: "hardware-tools",
      subcategoryId: "9-1",
      subcategoryName: "Power Tools",
      subcategorySlug: "power-tools",
      vendorId: "vendor-9",
      vendorName: "Jahangir Hardware",
      businessName: "Jahangir Tools & Hardware",
      verificationStatus: "approved",
    },
    "shah-cement-portland-50kg-bag": {
      id: "p1",
      name: "Shah Cement Portland 50kg Bag",
      slug: "shah-cement-portland-50kg-bag",
      description:
        "Premium quality Ordinary Portland Cement (OPC) from Shah Cement. Trusted by builders across Bangladesh.\n\nKey Features:\n• High strength\n• Consistent quality\n• Suitable for all construction work\n• Meets BDS standards",
      specifications:
        "• Weight: 50 kg per bag\n• Type: Ordinary Portland Cement (OPC)\n• Grade: 52.5N\n• Compressive Strength: 52.5 MPa at 28 days\n• Packaging: HDPE bags\n• Shelf Life: 3 months\n• Storage: Keep dry",
      brand: "Shah Cement",
      price: "520",
      salePrice: null,
      stockQuantity: 500,
      unitType: "bag",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=600&h=600&fit=crop",
      categoryId: "1",
      categoryName: "Cement & Binding Materials",
      categorySlug: "cement-binding-materials",
      subcategoryId: "1-1",
      subcategoryName: "OPC Cement",
      subcategorySlug: "opc-cement",
      vendorId: "vendor-1",
      vendorName: "Karim Ahmed",
      businessName: "Ahmed Hardware & Cement Depot",
      verificationStatus: "approved",
    },
    "bsrm-tmt-bar-16mm-per-kg": {
      id: "p2",
      name: "BSRM TMT Bar 16mm - Per Kg",
      slug: "bsrm-tmt-bar-16mm-per-kg",
      description:
        "Premium TMT bars from BSRM. Best quality steel for construction with superior strength and ductility.\n\nApplications:\n• High-rise buildings\n• Bridges\n• Industrial structures\n• Earthquake-resistant construction",
      specifications:
        "• Diameter: 16mm\n• Grade: Fe 500D\n• Length: 12 meters per rod\n• Weight per meter: 1.58 kg\n• Yield Strength: 500 MPa\n• Elongation: 18%\n• Manufacturing: TMT Process",
      brand: "BSRM",
      price: "75",
      salePrice: "72",
      stockQuantity: 2000,
      unitType: "kg",
      minimumOrderQuantity: 10,
      thumbnailUrl: "https://images.unsplash.com/photo-1585701797842-88191db3a7b0?w=600&h=600&fit=crop",
      categoryId: "2",
      categoryName: "Steel & Reinforcement",
      categorySlug: "steel-reinforcement",
      subcategoryId: "2-1",
      subcategoryName: "TMT Bars",
      subcategorySlug: "tmt-bars",
      vendorId: "vendor-2",
      vendorName: "Rahim Construction Supply",
      businessName: "Rahim Steel & Iron Works",
      verificationStatus: "approved",
    },
    "red-clay-bricks-1000-pcs": {
      id: "p3",
      name: "Red Clay Bricks (1000 pcs)",
      slug: "red-clay-bricks-1000-pcs",
      description:
        "First class red clay bricks. Perfect for wall construction.\n\nFeatures:\n• Uniform size\n• High strength\n• Low water absorption\n• Smooth finish",
      specifications:
        "• Size: 9.5\" x 4.5\" x 3\"\n• Color: Red\n• Compressive Strength: 10 N/mm²\n• Water Absorption: Less than 20%\n• Weight: 2.5-3.0 kg per brick\n• Class: First Class\n• Quantity: 1000 pieces",
      brand: "Local Manufacturer",
      price: "9500",
      salePrice: "8500",
      stockQuantity: 50,
      unitType: "lot",
      minimumOrderQuantity: 1,
      thumbnailUrl: "https://images.unsplash.com/photo-1615465605189-eb4c963d6e48?w=600&h=600&fit=crop",
      categoryId: "3",
      categoryName: "Bricks & Blocks",
      categorySlug: "bricks-blocks",
      subcategoryId: null,
      subcategoryName: null,
      subcategorySlug: null,
      vendorId: "vendor-3",
      vendorName: "Nasreen Begum",
      businessName: "Begum Bricks & Building Materials",
      verificationStatus: "approved",
    },
  };

  return mockProducts[slug as keyof typeof mockProducts] ?? null;
};

// Mock related products
const getMockRelatedProducts = (categoryId: string, currentProductId: string) => {
  const allMockProducts = [
    {
      id: "4",
      name: "Cement Holcim 50kg",
      slug: "cement-holcim-50kg",
      thumbnailUrl: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=400&fit=crop",
      price: "640",
      salePrice: "610",
      stockQuantity: 200,
      brand: "Holcim",
    },
    {
      id: "5",
      name: "Cement Seven Circles 50kg",
      slug: "cement-seven-circles-50kg",
      thumbnailUrl: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=400&fit=crop",
      price: "630",
      salePrice: null,
      stockQuantity: 180,
      brand: "Seven Circles",
    },
    {
      id: "6",
      name: "Steel Rod 12mm (Grade 60)",
      slug: "steel-rod-12mm",
      thumbnailUrl: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=400&h=400&fit=crop",
      price: "120",
      salePrice: "115",
      stockQuantity: 400,
      brand: "BSRM",
    },
    {
      id: "7",
      name: "Steel Rod 8mm (Grade 60)",
      slug: "steel-rod-8mm",
      thumbnailUrl: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=400&h=400&fit=crop",
      price: "65",
      salePrice: null,
      stockQuantity: 600,
      brand: "BSRM",
    },
    {
      id: "8",
      name: "Red Brick (Second Class)",
      slug: "red-brick-second-class",
      thumbnailUrl: "https://images.unsplash.com/photo-1615671524827-c1fe3973b648?w=400&h=400&fit=crop",
      price: "10",
      salePrice: "9",
      stockQuantity: 8000,
      brand: "Local Manufacturer",
    },
    {
      id: "9",
      name: "Concrete Block",
      slug: "concrete-block",
      thumbnailUrl: "https://images.unsplash.com/photo-1615671524827-c1fe3973b648?w=400&h=400&fit=crop",
      price: "35",
      salePrice: null,
      stockQuantity: 3000,
      brand: "ACI",
    },
  ];

  // Filter by category (mock logic)
  return allMockProducts.filter((p) => p.id !== currentProductId).slice(0, 6);
};

export const Route = createFileRoute("/products/$productSlug")({
  // In real implementation, this will use API calls
  // For now, we use mock data
  loader: async ({ params }) => {
    const { productSlug } = params;

    // TODO: Replace with real API call when database has data
    // const product = await orpc.product.getProductDetail({ slug: productSlug });
    // const relatedProducts = await orpc.product.getRelatedProducts({
    //   categoryId: product.categoryId,
    //   currentProductId: product.id,
    // });

    const product = getMockProduct(productSlug);

    if (!product) {
      throw new Error("Product not found");
    }

    const relatedProducts = getMockRelatedProducts(product.categoryId, product.id);

    return {
      product,
      relatedProducts,
    };
  },
  component: ProductDetailPageRoute,
});

function ProductDetailPageRoute() {
  const { product, relatedProducts } = Route.useLoaderData();

  return <ProductDetailPage product={product} relatedProducts={relatedProducts} />;
}
