import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import SignInForm from "@/components/auth/sign-in-form";
import SignUpForm from "@/components/auth/sign-up-form";
import { redirectIfAuthenticated } from "@/lib/auth-guards";

export const Route = createFileRoute("/login")({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: "Sign In to GhorBazar - Building Materials Marketplace",
      },
      {
        name: "description",
        content:
          "Sign in to GhorBazar to shop building materials, track orders, manage wishlist, and get exclusive deals. Join Bangladesh's trusted marketplace.",
      },
      // Open Graph
      {
        property: "og:title",
        content: "Sign In to GhorBazar",
      },
      {
        property: "og:description",
        content: "Sign in to shop building materials and track your orders.",
      },
      {
        property: "og:type",
        content: "website",
      },
      // Twitter Card
      {
        name: "twitter:card",
        content: "summary",
      },
      {
        name: "twitter:title",
        content: "Sign In to GhorBazar",
      },
    ],
  }),
  beforeLoad: async (opts) => {
    await redirectIfAuthenticated({ context: opts.context });
  },
});

function RouteComponent() {
  const [showSignIn, setShowSignIn] = useState(true);

  return (
    <div className="min-h-screen flex ">
      {/* Left Side - Branding with Hero Gradient */}
      <div className="hidden lg:flex justify-center lg:w-1/2 bg-gradient-hero relative overflow-hidden">
        {/* Decorative shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-white/5" />
          <div className="absolute top-1/2 -left-20 w-60 h-60 rounded-full bg-white/5" />
          <div className="absolute -bottom-20 right-1/4 w-40 h-40 rounded-full bg-white/10" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div className="mb-10">
            <h1 className="text-5xl font-bold mb-4 tracking-tight">
              GhorBazar
            </h1>
            <div className="h-1 w-24 bg-white/30 rounded-full" />
          </div>
          <h2 className="text-3xl font-semibold mb-8 leading-tight">
            Your Trusted Construction
            <br />
            Materials Marketplace
          </h2>
          <ul className="space-y-5 text-lg">
            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-white/90">
                Verified vendors you can trust
              </span>
            </li>
            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-white/90">
                Compare prices across multiple sellers
              </span>
            </li>
            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-white/90">
                Construction calculators for accurate estimates
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Right Side - Auth Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gradient-soft p-6">
        <div className="w-full max-w-md">
          {showSignIn ? (
            <SignInForm onSwitchToSignUp={() => setShowSignIn(false)} />
          ) : (
            <SignUpForm onSwitchToSignIn={() => setShowSignIn(true)} />
          )}
        </div>
      </div>
    </div>
  );
}
