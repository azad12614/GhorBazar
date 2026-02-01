import { Link } from "@tanstack/react-router";
import { Store, TrendingUp, Users, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VendorCTABanner() {
  return (
    <section className="py-12 md:py-16 bg-gradient-hero">
      <div className="container max-w-[1400px] mx-auto px-4 lg:px-6">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-white/20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Left: Content */}
            <div className="text-white">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
                Start Selling on GhorBazar
              </h2>
              <p className="text-lg text-white/90 mb-6">
                Join thousands of successful vendors and grow your construction
                materials business with Bangladesh&apos;s most trusted
                marketplace.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Wide Reach</h3>
                    <p className="text-sm text-white/80">
                      Access thousands of buyers
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Grow Sales</h3>
                    <p className="text-sm text-white/80">Boost your revenue</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Secure</h3>
                    <p className="text-sm text-white/80">
                      Trusted transactions
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Easy Setup</h3>
                    <p className="text-sm text-white/80">Start in minutes</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/login">
                  <Button
                    size="lg"
                    className="bg-white text-[#1e5a96] hover:bg-white/90 font-semibold w-full sm:w-auto shadow-lg"
                  >
                    <Store className="w-5 h-5 mr-2" />
                    Become a Vendor
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-gray-900 hover:bg-white/20 font-semibold w-full sm:w-auto"
                >
                  Learn More
                </Button>
              </div>
            </div>

            {/* Right: Visual/Stats */}
            <div className="hidden md:flex flex-col gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <Store className="w-8 h-8 text-[#1e5a96]" />
                  </div>
                  <div className="text-white">
                    <p className="text-3xl font-bold">5000+</p>
                    <p className="text-white/80">Active Vendors</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-white">
                    <p className="text-3xl font-bold">₹2Cr+</p>
                    <p className="text-white/80">Monthly Sales</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-white">
                    <p className="text-3xl font-bold">50K+</p>
                    <p className="text-white/80">Happy Buyers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
