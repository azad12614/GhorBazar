// Mock data for homepage components

export const mockBanners = {
  hero: [
    {
      id: "1",
      title: "Discover Amazing Deals",
      subtitle: "Shop the latest trends with exclusive discounts up to 70% off",
      imageUrl:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&h=600&fit=crop",
      linkUrl: "/products",
      linkText: "Shop Now",
    },
    {
      id: "2",
      title: "Build Your Dream",
      subtitle: "Quality construction materials at unbeatable prices",
      imageUrl:
        "https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1200&h=600&fit=crop",
      linkUrl: "/products",
      linkText: "Explore",
    },
    {
      id: "3",
      title: "New Season Collection",
      subtitle: "Discover our latest arrivals with amazing offers",
      imageUrl:
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1200&h=600&fit=crop",
      linkUrl: "/products",
      linkText: "View All",
    },
  ],
  side_top: {
    id: "side-1",
    title: "Up to 50% OFF",
    subtitle: "On Selected Items",
    label: "Limited Time",
    badge: "FLASH SALE",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=300&fit=crop",
    linkUrl: "/deals",
    linkText: "Shop Now",
  },
  side_bottom: {
    id: "side-2",
    title: "Popular Products",
    subtitle: "Highly Rated",
    label: "Trending Now",
    imageUrl:
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=300&fit=crop",
    linkUrl: "/products?sort=popular",
    linkText: "View Collection",
  },
};

export const mockCategories = [
  {
    id: "1",
    name: "Electronics",
    slug: "electronics",
    icon: "💻",
    subcategories: [
      "Smartphones",
      "Laptops",
      "Headphones",
      "Cameras",
      "Smart Watches",
    ],
  },
  {
    id: "2",
    name: "Fashion",
    slug: "fashion",
    icon: "👕",
    subcategories: [
      "Men's Clothing",
      "Women's Clothing",
      "Shoes",
      "Bags",
      "Accessories",
    ],
  },
  {
    id: "3",
    name: "Home & Living",
    slug: "home-living",
    icon: "🏠",
    subcategories: ["Furniture", "Kitchenware", "Bedding", "Decor", "Lighting"],
  },
  {
    id: "4",
    name: "Beauty & Personal Care",
    slug: "beauty",
    icon: "💄",
    subcategories: [
      "Skincare",
      "Makeup",
      "Haircare",
      "Fragrances",
      "Bath & Body",
    ],
  },
  {
    id: "5",
    name: "Books & Stationery",
    slug: "books",
    icon: "📚",
    subcategories: [
      "Fiction",
      "Non-Fiction",
      "Textbooks",
      "Notebooks",
      "Art Supplies",
    ],
  },
  {
    id: "6",
    name: "Sports & Outdoors",
    slug: "sports",
    icon: "⚽",
    subcategories: [
      "Exercise Equipment",
      "Sports Gear",
      "Camping",
      "Cycling",
      "Yoga",
    ],
  },
  {
    id: "7",
    name: "Grocery & Food",
    slug: "grocery",
    icon: "🛒",
    subcategories: ["Snacks", "Beverages", "Fresh Produce", "Dairy", "Pantry"],
  },
  {
    id: "8",
    name: "Baby & Kids",
    slug: "baby-kids",
    icon: "🧸",
    subcategories: [
      "Baby Care",
      "Toys",
      "Kids Clothing",
      "School Supplies",
      "Games",
    ],
  },
  {
    id: "9",
    name: "Automotive",
    slug: "automotive",
    icon: "🚗",
    subcategories: [
      "Car Accessories",
      "Bike Accessories",
      "Tools",
      "Car Care",
      "Parts",
    ],
  },
];

export const mockProducts = [
  {
    id: "p1",
    name: "Luxurious Steel Chicken",
    imageUrl:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop",
    price: "13952",
    salePrice: null,
    rating: 5.0,
    reviewCount: 357,
    discountPercentage: null,
    isFreeShipping: false,
    isPlatformChoice: true,
    stockQuantity: 50,
  },
  {
    id: "p2",
    name: "Modern Metal Hat",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
    price: "44258",
    salePrice: "35406",
    rating: 4.9,
    reviewCount: 1827,
    discountPercentage: 20,
    isFreeShipping: false,
    isPlatformChoice: true,
    stockQuantity: 120,
  },
  {
    id: "p3",
    name: "Tasty Metal Salad",
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
    price: "38106",
    salePrice: "15242",
    rating: 4.6,
    reviewCount: 1445,
    discountPercentage: 60,
    isFreeShipping: true,
    isPlatformChoice: true,
    stockQuantity: 85,
  },
  {
    id: "p4",
    name: "Generic Aluminum Soap",
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
    price: "13553",
    salePrice: "10165",
    rating: 4.7,
    reviewCount: 1744,
    discountPercentage: 25,
    isFreeShipping: true,
    isPlatformChoice: true,
    stockQuantity: 200,
  },
  {
    id: "p5",
    name: "Ergonomic Frozen Shirt",
    imageUrl:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop",
    price: "8500",
    salePrice: "7225",
    rating: 4.5,
    reviewCount: 892,
    discountPercentage: 15,
    isFreeShipping: false,
    isPlatformChoice: false,
    stockQuantity: 45,
  },
  {
    id: "p6",
    name: "Incredible Wooden Mouse",
    imageUrl:
      "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&h=400&fit=crop",
    price: "22000",
    salePrice: "8800",
    rating: 4.8,
    reviewCount: 2156,
    discountPercentage: 60,
    isFreeShipping: true,
    isPlatformChoice: false,
    stockQuantity: 33,
  },
  {
    id: "p7",
    name: "Practical Plastic Pants",
    imageUrl:
      "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=400&fit=crop",
    price: "15000",
    salePrice: "10500",
    rating: 4.4,
    reviewCount: 678,
    discountPercentage: 30,
    isFreeShipping: true,
    isPlatformChoice: false,
    stockQuantity: 78,
  },
  {
    id: "p8",
    name: "Handcrafted Rubber Bike",
    imageUrl:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop",
    price: "45000",
    salePrice: "31500",
    rating: 4.9,
    reviewCount: 3421,
    discountPercentage: 30,
    isFreeShipping: true,
    isPlatformChoice: true,
    stockQuantity: 15,
  },
  {
    id: "p9",
    name: "Licensed Granite Sausages",
    imageUrl:
      "https://images.unsplash.com/photo-1491553895911-0055uj00c6b8?w=400&h=400&fit=crop",
    price: "5600",
    salePrice: null,
    rating: 4.2,
    reviewCount: 234,
    discountPercentage: null,
    isFreeShipping: false,
    isPlatformChoice: false,
    stockQuantity: 156,
  },
  {
    id: "p10",
    name: "Refined Steel Computer",
    imageUrl:
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop",
    price: "75000",
    salePrice: "52500",
    rating: 4.8,
    reviewCount: 4521,
    discountPercentage: 30,
    isFreeShipping: true,
    isPlatformChoice: true,
    stockQuantity: 28,
  },
];

export const mockDeals = mockProducts
  .filter((p) => p.discountPercentage && p.discountPercentage >= 30)
  .map((p) => ({
    ...p,
    discountPercentage: 70, // Override for deals
  }));

export const mockFeatured = mockProducts.filter((p) => p.isPlatformChoice);

export const mockPopular = mockProducts
  .sort((a, b) => b.reviewCount - a.reviewCount)
  .slice(0, 6);

export const mockNewArrivals = mockProducts.slice().reverse();
