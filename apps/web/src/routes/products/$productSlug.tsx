import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/product-detail-page";
import { client } from "@/utils/orpc";

export const Route = createFileRoute("/products/$productSlug")({
  loader: async ({ params }) => {
    // Fetch product details from API
    const product = await client.product.getProductDetail({
      slug: params.productSlug,
    });

    if (!product) {
      throw new Error(`Product not found: ${params.productSlug}`);
    }

    // Fetch related products
    const relatedProducts = await client.product.getRelatedProducts({
      categoryId: product.categoryId,
      currentProductId: product.id,
      limit: 6,
    });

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
