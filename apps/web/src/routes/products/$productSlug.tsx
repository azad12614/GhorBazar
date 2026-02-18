import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/product/product-detail-page";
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
  head: ({ loaderData }) => {
    const { product } = loaderData || {};
    if (!product) return { meta: [] };

    const price = product.salePrice || product.price;
    const priceFormatted = `৳${parseInt(price).toLocaleString()}`;
    const inStock = product.stockQuantity > 0;

    // Create description from product details (max 160 chars)
    const description =
      product.description
        ?.slice(0, 157)
        .trim()
        .concat(product.description.length > 157 ? "..." : "") ||
      `${product.name} - ${priceFormatted}. ${inStock ? "In stock" : "Out of stock"}. ${product.brand ? `Brand: ${product.brand}` : ""} from ${product.businessName}.`.slice(
        0,
        160,
      );

    return {
      meta: [
        {
          title: `${product.name} - ${priceFormatted} | GhorBazar`,
        },
        {
          name: "description",
          content: description,
        },
        {
          name: "keywords",
          content: `${product.name}, ${product.categoryName}, ${product.brand || ""}, ${product.businessName}, building materials, buy online Bangladesh`,
        },
        // Open Graph
        {
          property: "og:title",
          content: `${product.name} - ${priceFormatted}`,
        },
        {
          property: "og:description",
          content: description,
        },
        {
          property: "og:type",
          content: "product",
        },
        {
          property: "og:image",
          content: product.thumbnailUrl || "",
        },
        {
          property: "product:price:amount",
          content: price,
        },
        {
          property: "product:price:currency",
          content: "BDT",
        },
        {
          property: "product:availability",
          content: inStock ? "in stock" : "out of stock",
        },
        // Twitter Card
        {
          name: "twitter:card",
          content: "summary_large_image",
        },
        {
          name: "twitter:title",
          content: `${product.name} - ${priceFormatted}`,
        },
        {
          name: "twitter:description",
          content: description,
        },
        {
          name: "twitter:image",
          content: product.thumbnailUrl || "",
        },
      ],
    };
  },
  component: ProductDetailPageRoute,
});

function ProductDetailPageRoute() {
  const { product, relatedProducts } = Route.useLoaderData();

  return (
    <ProductDetailPage
      product={{ ...product, rating: product.rating || "0" }}
      relatedProducts={relatedProducts}
    />
  );
}
