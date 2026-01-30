/* eslint-disable @typescript-eslint/only-throw-error */
// import { createFileRoute, redirect } from "@tanstack/react-router";
// import { authClient } from "@/lib/auth-client";
// import {
//   FeaturedProducts,
//   NewArrivals,
//   Footer,
//   HeroCarousel,
//   SideBanners,
//   CategoryShowcase,
// } from "@/components/homepage";

// export const Route = createFileRoute("/")({
//   component: HomeComponent,
// });

// function HomeComponent() {
//   return (
//     <div className="min-h-screen flex flex-col bg-background">
//       {/* Hero Section */}
//       <section className="py-3 md:py-4 lg:py-6 xl:py-8">
//         <div className="container max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-6">
//           {/* Hero Carousel and Side Banners */}
//           {/* <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-5"> */}
//           <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-5">
//             <div className="md:col-span-2 lg:col-span-3">
//               <HeroCarousel />
//             </div>
//             <div className="md:col-span-1 space-y-2 md:space-y-3 lg:space-y-4">
//               <SideBanners />
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Category Showcase */}
//       <CategoryShowcase />

//       {/* Main Content */}
//       <main className="flex-1">
//         {/* Today's Deals */}
//         <FeaturedProducts
//           type="deal"
//           title="Today's Deals"
//           showCountdown={true}
//         />

//         {/* Featured Products */}
//         <FeaturedProducts
//           type="featured"
//           title="Featured Products"
//         />

//         {/* New Arrivals */}
//         <NewArrivals />

//         {/* Popular Products */}
//         <FeaturedProducts
//           type="popular"
//           title="Popular Products"
//         />
//       </main>

//       {/* Footer */}
//       <Footer />
//     </div>
//   );
// }
import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";
import {
  FeaturedProducts,
  NewArrivals,
  Footer,
  HeroCarousel,
  SideBanners,
  CategoryShowcase,
  VendorCTABanner,
} from "@/components/homepage";

export const Route = createFileRoute("/")({
  component: HomeComponent,
  beforeLoad: async () => {
    // Check if user is authenticated - wrap in try/catch to handle server being down
    try {
      const { data: session } = await authClient.getSession();

      if (session?.user) {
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

        {/* Popular Products */}
        <FeaturedProducts type="popular" title="Popular Products" />
      </main>

      {/* Vendor CTA Banner */}
      <VendorCTABanner />

      {/* Footer */}
      <Footer />
    </div>
  );
}
