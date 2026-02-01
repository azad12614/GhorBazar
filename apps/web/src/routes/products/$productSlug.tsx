import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/product-detail-page";
import { allMockProducts } from "@/components/homepage/all-mock-products";

// Map category IDs to names and slugs
const categoryMap: Record<string, { name: string; slug: string }> = {
  "1": { name: "Cement & Concrete", slug: "cement-concrete" },
  "2": { name: "Bricks & Blocks", slug: "bricks-blocks" },
  "3": { name: "Steel & Iron", slug: "steel-iron" },
  "4": { name: "Paints & Finishes", slug: "paints-finishes" },
  "5": { name: "Tiles & Flooring", slug: "tiles-flooring" },
  "6": { name: "Plumbing", slug: "plumbing" },
  "7": { name: "Electrical", slug: "electrical" },
  "8": { name: "Wood & Timber", slug: "wood-timber" },
  "9": { name: "Tools & Hardware", slug: "tools-hardware" },
};

export const Route = createFileRoute("/products/$productSlug")({
  loader: ({ params }) => {
    const mockProduct = allMockProducts.find(
      (p) => p.slug === params.productSlug,
    );

    if (!mockProduct) {
      throw new Error(`Product not found: ${params.productSlug}`);
    }

    const category = categoryMap[mockProduct.categoryId] ?? {
      name: "General",
      slug: "general",
    };

    // Transform mock product to match ProductDetailPage expected props
    const product = {
      id: mockProduct.id,
      name: mockProduct.name,
      slug: mockProduct.slug,
      description: `High quality ${mockProduct.name}. Perfect for construction and home improvement projects. Made with premium materials for long-lasting durability.`,
      specifications: `Brand: ${mockProduct.brand}\nRating: ${mockProduct.rating}/5\nReviews: ${mockProduct.reviewCount}`,
      brand: mockProduct.brand,
      price: mockProduct.price,
      salePrice: mockProduct.salePrice,
      stockQuantity: mockProduct.stockQuantity,
      unitType: "piece",
      minimumOrderQuantity: 1,
      thumbnailUrl: mockProduct.imageUrl,
      categoryId: mockProduct.categoryId,
      categoryName: category.name,
      categorySlug: category.slug,
      subcategoryId: null,
      subcategoryName: null,
      subcategorySlug: null,
      vendorId: "vendor-1",
      vendorName: "Demo Vendor",
      businessName: "GhorBazar Official Store",
      verificationStatus: "verified",
    };

    const relatedProducts = allMockProducts
      .filter(
        (p) =>
          p.categoryId === mockProduct.categoryId && p.id !== mockProduct.id,
      )
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        thumbnailUrl: p.imageUrl,
        price: p.price,
        salePrice: p.salePrice,
        stockQuantity: p.stockQuantity,
        brand: p.brand,
      }));

    return { product, relatedProducts };
  },
  component: ProductDetailPageRoute,
});

function ProductDetailPageRoute() {
  const { product, relatedProducts } = Route.useLoaderData();

  return (
    <ProductDetailPage product={product} relatedProducts={relatedProducts} />
  );
}
