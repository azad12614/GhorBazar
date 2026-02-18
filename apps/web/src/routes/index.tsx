import { createFileRoute, redirect } from "@tanstack/react-router";
import { getGuestCart, clearGuestCart } from "@/utils/guest-cart";
import { client } from "@/utils/orpc";
import {
  FeaturedProducts,
  PopularProducts,
  NewArrivals,
  Footer,
  HeroCarousel,
  SideBanners,
  CategoryShowcase,
  VendorCTABanner,
} from "@/components/homepage";

export const Route = createFileRoute("/")({
  component: HomeComponent,
  head: () => ({
    meta: [
      {
        title: "GhorBazar - Building Materials Marketplace Bangladesh",
      },
      {
        name: "description",
        content:
          "Buy quality cement, bricks, steel, paint, tiles & more from verified vendors. Best prices, free shipping on orders ৳5000+. Shop building materials online.",
      },
      {
        name: "keywords",
        content:
          "building materials, construction materials, cement, bricks, steel, paint, tiles, Bangladesh, online marketplace",
      },
      // Open Graph
      {
        property: "og:title",
        content: "GhorBazar - Building Materials Marketplace Bangladesh",
      },
      {
        property: "og:description",
        content:
          "Buy quality cement, bricks, steel, paint, tiles & more from verified vendors. Best prices, free shipping on orders ৳5000+.",
      },
      {
        property: "og:type",
        content: "website",
      },
      // Twitter Card
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
      {
        name: "twitter:title",
        content: "GhorBazar - Building Materials Marketplace Bangladesh",
      },
      {
        name: "twitter:description",
        content:
          "Buy quality cement, bricks, steel, paint, tiles & more from verified vendors. Best prices, free shipping.",
      },
    ],
  }),
  beforeLoad: async ({ context }) => {
    // Session is already resolved by the root route's beforeLoad (SSR-safe)
    const session = context.session;

    try {
      if (session?.user) {
        // Merge guest cart if exists (client-side only)
        if (typeof window !== "undefined") {
          const guestCart = getGuestCart();
          if (guestCart.length > 0) {
            try {
              await client.cart.mergeGuestCart({
                guestCartItems: guestCart.map((item) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                })),
              });
              clearGuestCart();
            } catch (error) {
              console.error("Error merging guest cart:", error);
            }
          }

          // Override localStorage pendingRole with DB role if user already has a role assigned
          const userRole = session.user.role;
          if (userRole) {
            const pendingRole = localStorage.getItem("pendingRole");
            if (pendingRole && pendingRole !== userRole) {
              localStorage.setItem("pendingRole", userRole);
            }
          }
        }

        // Redirect based on role
        const userRole = session.user.role;
        if (userRole === "vendor") {
          throw redirect({ to: "/vendor/dashboard" });
        } else if (userRole === "buyer") {
          throw redirect({ to: "/dashboard" });
        }
      }
    } catch (error: unknown) {
      // If it's a redirect, re-throw it
      if (error && typeof error === "object" && "to" in error) {
        throw error;
      }
      // Otherwise, just continue to homepage (server might be down)
      console.warn("Could not check session:", error);
    }
  },
});

function HomeComponent() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Hero Section */}
      <section className="py-4 md:py-6 lg:py-8">
        <div className="container max-w-[1400px] mx-auto px-4 lg:px-6">
          {/* Hero Carousel and Side Banners */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-5">
            <div className="lg:col-span-3">
              <HeroCarousel />
            </div>
            <div className="lg:col-span-1 space-y-3 md:space-y-4">
              <SideBanners />
            </div>
          </div>
        </div>
      </section>

      {/* Category Showcase */}
      <CategoryShowcase />

      {/* Main Content */}
      <main className="flex-1">
        {/* Today's Deals */}
        <FeaturedProducts
          type="deal"
          title="Today's Deals"
          showCountdown={true}
        />

        {/* Featured Products */}
        <FeaturedProducts type="featured" title="Featured Products" />

        {/* New Arrivals */}
        <NewArrivals />

        {/* Popular Products — Trending / All-Time */}
        <PopularProducts />
      </main>

      {/* Vendor CTA Banner */}
      <VendorCTABanner />

      {/* Footer */}
      <Footer />
    </div>
  );
}
