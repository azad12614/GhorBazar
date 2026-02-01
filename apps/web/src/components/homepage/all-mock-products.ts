// Extended mock data for all products page - 100 products total
import { mockProducts } from "./mock-data-construction";

const brands = [
  "Shah Cement",
  "BSRM",
  "Berger",
  "Asian Paints",
  "RAK Ceramics",
  "Partex",
  "RFL",
];
const categories = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

// Generate 100 products by duplicating and modifying the base set
export const allMockProducts = Array.from({ length: 100 }, (_, index) => {
  const baseProduct = mockProducts[index % mockProducts.length];
  const productName = `${baseProduct.name} - Variant ${Math.floor(index / 10) + 1}`;
  const slug = productName
    .toLowerCase()
    .replace(/[()]/g, "") // Remove parentheses first
    .replace(/\s+/g, "-") // Replace spaces with single dash
    .replace(/-+/g, "-") // Replace multiple dashes with single dash
    .replace(/^-|-$/g, ""); // Trim leading/trailing dashes

  return {
    ...baseProduct,
    id: `p${index + 1}`,
    name: productName,
    slug: slug,
    price: (Number(baseProduct.price) + index * 50).toString(),
    salePrice: baseProduct.salePrice
      ? (Number(baseProduct.salePrice) + index * 40).toString()
      : null,
    stockQuantity: Math.floor(Math.random() * 200) + 10,
    rating: (4 + Math.random()).toFixed(1),
    reviewCount: Math.floor(Math.random() * 500) + 50,
    brand: brands[index % brands.length],
    categoryId: categories[index % categories.length],
  };
});
