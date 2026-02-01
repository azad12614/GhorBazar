// Mock data for GhorBazar - Construction Materials Marketplace

export const mockBanners = {
  hero: [
    {
      id: "1",
      title: "Premium Construction Materials",
      subtitle:
        "Up to 30% off on bulk cement orders - Free delivery within Dhaka",
      imageUrl:
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&h=500&fit=crop",
      linkUrl: "/products?categoryId=cement",
      linkText: "Shop Now",
    },
    {
      id: "2",
      title: "High-Quality Steel & Rods",
      subtitle: "TMT bars, MS rods, and steel angles - Best prices guaranteed",
      imageUrl:
        "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=1200&h=500&fit=crop",
      linkUrl: "/products?categoryId=steel",
      linkText: "View Collection",
    },
    {
      id: "3",
      title: "Free Delivery on Large Orders",
      subtitle:
        "Orders over ৳50,000 within Dhaka city - Same day delivery available",
      imageUrl:
        "https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=1200&h=500&fit=crop",
      linkUrl: "/products",
      linkText: "Start Shopping",
    },
  ],
  side_top: {
    id: "side-1",
    title: "Paint Sale",
    subtitle: "Premium Paints",
    label: "Up to 25% OFF",
    badge: "PAINT SALE",
    imageUrl:
      "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500&h=250&fit=crop",
    linkUrl: "/products?categoryId=paint",
    linkText: "Shop Now",
  },
  side_bottom: {
    id: "side-2",
    title: "Best Sellers",
    subtitle: "Top Construction Materials",
    label: "Trending Now",
    badge: "TOP PICKS",
    imageUrl:
      "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=500&h=250&fit=crop",
    linkUrl: "/products?section=popular",
    linkText: "View Collection",
  },
};

export const mockCategories = [
  {
    id: "1",
    name: "Cement & Concrete",
    slug: "cement-concrete",
    icon: "🏗️",
    subcategories: [
      "Portland Cement",
      "Ready Mix Concrete",
      "White Cement",
      "Concrete Blocks",
      "Cement Bags",
    ],
  },
  {
    id: "2",
    name: "Bricks & Blocks",
    slug: "bricks-blocks",
    icon: "🧱",
    subcategories: [
      "Red Bricks",
      "Concrete Blocks",
      "Hollow Blocks",
      "Paving Blocks",
      "Clay Bricks",
    ],
  },
  {
    id: "3",
    name: "Steel & Iron",
    slug: "steel-iron",
    icon: "⚙️",
    subcategories: [
      "TMT Bars",
      "MS Rods",
      "Steel Angles",
      "MS Pipes",
      "Steel Plates",
    ],
  },
  {
    id: "4",
    name: "Paint & Coating",
    slug: "paint-coating",
    icon: "🎨",
    subcategories: [
      "Wall Paint",
      "Wood Paint",
      "Enamel Paint",
      "Primer",
      "Putty",
    ],
  },
  {
    id: "5",
    name: "Tiles & Flooring",
    slug: "tiles-flooring",
    icon: "⬜",
    subcategories: [
      "Ceramic Tiles",
      "Vitrified Tiles",
      "Marble",
      "Granite",
      "Wooden Flooring",
    ],
  },
  {
    id: "6",
    name: "Plumbing & Sanitary",
    slug: "plumbing-sanitary",
    icon: "🚰",
    subcategories: [
      "PVC Pipes",
      "Faucets",
      "Sanitary Ware",
      "Water Tanks",
      "Bath Fittings",
    ],
  },
  {
    id: "7",
    name: "Electrical & Wiring",
    slug: "electrical-wiring",
    icon: "💡",
    subcategories: [
      "Wires & Cables",
      "Switches",
      "LED Lights",
      "MCB",
      "Distribution Boards",
    ],
  },
  {
    id: "8",
    name: "Doors & Windows",
    slug: "doors-windows",
    icon: "🚪",
    subcategories: [
      "Wooden Doors",
      "uPVC Windows",
      "Aluminum Windows",
      "Door Frames",
      "Glass Doors",
    ],
  },
  {
    id: "9",
    name: "Hardware & Tools",
    slug: "hardware-tools",
    icon: "🔧",
    subcategories: [
      "Power Tools",
      "Hand Tools",
      "Safety Equipment",
      "Nails & Screws",
      "Locks",
    ],
  },
];

export const mockProducts = [
  {
    id: "p1",
    name: "Shah Cement Portland 50kg Bag",
    slug: "shah-cement-portland-50kg-bag",
    imageUrl:
      "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400&h=400&fit=crop",
    price: "520",
    salePrice: null,
    rating: 4.8,
    reviewCount: 245,
    discountPercentage: null,
    isFreeShipping: false,
    isPlatformChoice: true,
    stockQuantity: 500,
  },
  {
    id: "p2",
    name: "BSRM TMT Bar 16mm - Per Kg",
    slug: "bsrm-tmt-bar-16mm-per-kg",
    imageUrl:
      "https://images.unsplash.com/photo-1585701797842-88191db3a7b0?w=400&h=400&fit=crop",
    price: "75",
    salePrice: "72",
    rating: 4.9,
    reviewCount: 432,
    discountPercentage: 4,
    isFreeShipping: false,
    isPlatformChoice: true,
    stockQuantity: 2000,
  },
  {
    id: "p3",
    name: "Red Clay Bricks (1000 pcs)",
    slug: "red-clay-bricks-1000-pcs",
    imageUrl:
      "https://images.unsplash.com/photo-1615465605189-eb4c963d6e48?w=400&h=400&fit=crop",
    price: "9500",
    salePrice: "8500",
    rating: 4.6,
    reviewCount: 189,
    discountPercentage: 11,
    isFreeShipping: true,
    isPlatformChoice: false,
    stockQuantity: 50,
  },
  {
    id: "p4",
    name: "Asian Paints Apcolite - White 20L",
    slug: "asian-paints-apcolite-white-20l",
    imageUrl:
      "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=400&fit=crop",
    price: "4200",
    salePrice: "3780",
    rating: 4.7,
    reviewCount: 315,
    discountPercentage: 10,
    isFreeShipping: false,
    isPlatformChoice: true,
    stockQuantity: 80,
  },
  {
    id: "p5",
    name: "Vitrified Floor Tiles 2x2 ft (Box of 4)",
    slug: "vitrified-floor-tiles-2x2-ft-box-of-4",
    imageUrl:
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=400&fit=crop",
    price: "850",
    salePrice: null,
    rating: 4.5,
    reviewCount: 156,
    discountPercentage: null,
    isFreeShipping: false,
    isPlatformChoice: false,
    stockQuantity: 200,
  },
  {
    id: "p6",
    name: "MS Rod 12mm - Per Kg",
    slug: "ms-rod-12mm-per-kg",
    imageUrl:
      "https://images.unsplash.com/photo-1597466765990-64ad1c35dafc?w=400&h=400&fit=crop",
    price: "68",
    salePrice: "64",
    rating: 4.8,
    reviewCount: 289,
    discountPercentage: 6,
    isFreeShipping: false,
    isPlatformChoice: true,
    stockQuantity: 1500,
  },
  {
    id: "p7",
    name: "PVC Pipes 3 inch - 10ft",
    slug: "pvc-pipes-3-inch-10ft",
    imageUrl:
      "https://images.unsplash.com/photo-1590845947670-c009801ffa74?w=400&h=400&fit=crop",
    price: "450",
    salePrice: null,
    rating: 4.4,
    reviewCount: 134,
    discountPercentage: null,
    isFreeShipping: false,
    isPlatformChoice: false,
    stockQuantity: 300,
  },
  {
    id: "p8",
    name: "LED Bulb 12W (Pack of 10)",
    slug: "led-bulb-12w-pack-of-10",
    imageUrl:
      "https://images.unsplash.com/photo-1550985543-49bee3167284?w=400&h=400&fit=crop",
    price: "1200",
    salePrice: "960",
    rating: 4.6,
    reviewCount: 278,
    discountPercentage: 20,
    isFreeShipping: false,
    isPlatformChoice: false,
    stockQuantity: 120,
  },
  {
    id: "p9",
    name: "Solid Wood Door - 7ft x 3ft",
    slug: "solid-wood-door-7ft-x-3ft",
    imageUrl:
      "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=400&h=400&fit=crop",
    price: "12500",
    salePrice: null,
    rating: 4.9,
    reviewCount: 67,
    discountPercentage: null,
    isFreeShipping: true,
    isPlatformChoice: true,
    stockQuantity: 25,
  },
  {
    id: "p10",
    name: "Power Drill Machine 13mm",
    slug: "power-drill-machine-13mm",
    imageUrl:
      "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400&h=400&fit=crop",
    price: "3500",
    salePrice: "2800",
    rating: 4.7,
    reviewCount: 198,
    discountPercentage: 20,
    isFreeShipping: false,
    isPlatformChoice: false,
    stockQuantity: 45,
  },
];

// Filtered arrays for different sections
export const mockDeals = mockProducts
  .filter((p) => p.salePrice !== null)
  .slice(0, 5);
export const mockFeatured = [
  mockProducts[0],
  mockProducts[1],
  mockProducts[3],
  mockProducts[8],
  mockProducts[9],
];
export const mockPopular = [
  mockProducts[1],
  mockProducts[0],
  mockProducts[3],
  mockProducts[6],
  mockProducts[7],
];
export const mockNewArrivals = [
  mockProducts[9],
  mockProducts[4],
  mockProducts[7],
  mockProducts[2],
  mockProducts[5],
];
