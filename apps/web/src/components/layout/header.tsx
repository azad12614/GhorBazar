import { authClient } from "@/lib/auth-client";
import { getGuestCartCount } from "@/utils/guest-cart";
import { client, orpc, queryClient } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import CartSidebar from "../cart/cart-sidebar";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import UserMenu from "./user-menu";

export default function Header() {
  const navigate = useNavigate();
  const [isClient, setIsClient] = useState(false);

  // Set isClient to true on mount (client-side only)
  useEffect(() => {
    setIsClient(true);
  }, []);

  const { data: session, isPending } = authClient.useSession();
  const { data: categories } = useQuery({
    ...orpc.homepage.getCategories.queryOptions({ input: { limit: 8 } }),
    enabled: isClient,
  });

  // Fetch cart data for authenticated users
  const { data: cartData } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => await client.cart.getCart(),
    enabled: isClient && !!session?.user,
    refetchOnWindowFocus: true,
  });

  // Fetch wishlist count for authenticated users
  const { data: wishlistData } = useQuery({
    queryKey: ["wishlist", "count"],
    queryFn: async () => await client.wishlist.getWishlistCount(),
    enabled: isClient && !!session?.user,
    refetchOnWindowFocus: true,
  });

  const [showCategories, setShowCategories] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const categoriesRef = useRef<HTMLDivElement>(null);

  // Clear cart cache when user signs out
  useEffect(() => {
    if (!session?.user && isClient) {
      queryClient.removeQueries({ queryKey: ["cart"] });
    }
  }, [session?.user, isClient]);

  // Handle click outside to close categories dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        categoriesRef.current &&
        event.target instanceof Node &&
        !categoriesRef.current.contains(event.target)
      ) {
        setShowCategories(false);
      }
    };

    if (showCategories) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showCategories]);

  // Get search from URL
  const getSearchFromUrl = () => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return params.get("search") ?? "";
    }
    return "";
  };

  const [searchQuery, setSearchQuery] = useState(getSearchFromUrl());
  const [guestCartCount, setGuestCartCount] = useState(0);

  // Get cart item count - authenticated vs guest
  const cartItemCount = session?.user
    ? cartData?.itemCount || 0
    : guestCartCount;

  // Get wishlist count
  const wishlistCount = wishlistData?.count || 0;

  // Sync search query with URL changes
  useEffect(() => {
    const handleUrlChange = () => {
      setSearchQuery(getSearchFromUrl());
    };

    // Update on mount and when URL changes
    handleUrlChange();
    window.addEventListener("popstate", handleUrlChange);

    return () => window.removeEventListener("popstate", handleUrlChange);
  }, []);

  // Clear cart cache when user signs out
  useEffect(() => {
    if (!session?.user && isClient) {
      queryClient.removeQueries({ queryKey: ["cart"] });
    }
  }, [session?.user, isClient]);

  // Track guest cart count
  useEffect(() => {
    if (!session?.user && isClient) {
      setGuestCartCount(getGuestCartCount());

      const handleGuestCartUpdate = () => {
        setGuestCartCount(getGuestCartCount());
      };

      window.addEventListener("guestCartUpdated", handleGuestCartUpdate);
      return () =>
        window.removeEventListener("guestCartUpdated", handleGuestCartUpdate);
    }
  }, [session?.user, isClient]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      void navigate({
        to: "/products/all",
        search: {
          page: 1,
          limit: 20,
          sortBy: "createdAt",
          sortOrder: "desc",
          search: searchQuery.trim(),
        },
      });
    }
  };

  const navLinks = [
    {
      to: "/products/all" as const,
      label: "All Products",
      search: {
        page: 1,
        limit: 20,
        sortBy: "createdAt" as const,
        sortOrder: "desc" as const,
      },
    },
    {
      to: "/products/all" as const,
      label: "Today's Deals",
      search: {
        page: 1,
        limit: 20,
        sortBy: "createdAt" as const,
        sortOrder: "desc" as const,
        onSale: true,
      },
    },
    {
      to: "/products/all" as const,
      label: "New Arrivals",
      search: {
        page: 1,
        limit: 20,
        sortBy: "createdAt" as const,
        sortOrder: "desc" as const,
      },
    },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 bg-[#1a2847] z-50 shadow-md w-full">
      {/* Main Header */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1eb3e0] to-[#1e5a96] flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white font-bold text-xl">G</span>
            </div>
            <span className="font-bold text-xl hidden md:block text-white">
              GhorBazar
            </span>
          </Link>

          {/* Search Bar - Tablet & Desktop */}
          {}
          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-2xl hidden sm:block"
          >
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/70" />
              <Input
                type="search"
                placeholder="Search for construction materials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 h-11 bg-white/10 border border-white/30 rounded-xl text-white placeholder:text-white/70 hover:bg-white/15 focus:bg-white/20 focus:border-white/50 transition-colors"
              />
            </div>
          </form>

          {/* Navigation Links - Desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => {
                void navigate({
                  to: "/products/all",
                  search: {
                    page: 1,
                    limit: 20,
                    sortBy: "createdAt" as const,
                    sortOrder: "desc" as const,
                  },
                });
              }}
              className="text-sm font-medium text-white hover:text-[#1eb3e0] px-3 py-2 rounded-lg hover:bg-white/10 transition-all"
            >
              All Products
            </button>
            {navLinks.slice(1).map(({ to, label, search }) => (
              <Link
                key={label}
                to={to}
                search={search}
                className="text-sm font-medium text-white hover:text-[#1eb3e0] px-3 py-2 rounded-lg hover:bg-white/10 transition-all"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Wishlist */}
            {session?.user ? (
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:flex rounded-lg hover:bg-white/10 relative text-white cursor-pointer"
                onClick={() => void navigate({ to: "/wishlist" })}
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1.5 bg-[#1eb3e0] text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
                    {wishlistCount}
                  </span>
                )}
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:flex rounded-lg hover:bg-white/10 relative text-white cursor-pointer"
                onClick={() => void navigate({ to: "/login" })}
              >
                <Heart className="w-5 h-5" />
              </Button>
            )}

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-lg hover:bg-white/10 text-white cursor-pointer"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1.5 bg-[#1eb3e0] text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
                  {cartItemCount}
                </span>
              )}
            </Button>

            {/* User Menu / Sign In */}
            {!isPending && session?.user ? (
              <UserMenu session={session} />
            ) : !isPending ? (
              <Link to="/login">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-lg border-white/30 bg-transparent hover:bg-white/10 hover:border-white/50 text-white hover:text-white cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden md:inline">Sign In</span>
                </Button>
              </Link>
            ) : (
              <div className="w-[88px] h-9" />
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="sm:hidden text-white hover:bg-white/10"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
              }}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="border-t border-white/10 bg-[#1e5a96] hidden sm:block">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6">
          <div className="flex items-center gap-4 h-12">
            {/* All Categories Dropdown */}
            <div className="relative" ref={categoriesRef}>
              <button
                onClick={() => setShowCategories(!showCategories)}
                className="flex items-center gap-2 px-4 py-2 bg-[#1eb3e0] text-white rounded-lg text-sm font-medium hover:bg-[#1eb3e0]/90 transition-colors"
              >
                All Categories
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showCategories ? "rotate-180" : ""}`}
                />
              </button>

              {/* Mega Menu */}
              {showCategories && (
                <div className="absolute top-full left-0 mt-2 w-200 bg-card border border-border rounded-lg shadow-lg z-50 p-6">
                  <h3 className="text-sm font-semibold mb-4 text-muted-foreground">
                    Browse Categories
                  </h3>
                  <div className="grid grid-cols-3 gap-6">
                    {categories?.map(
                      (cat: {
                        id: string;
                        name: string;
                        subcategories: { id: string; name: string }[];
                      }) => (
                        <div key={cat.id}>
                          <a
                            href={`/products?categoryId=${cat.id}`}
                            className="font-medium hover:text-primary transition-colors block"
                            onClick={() => setShowCategories(false)}
                          >
                            {cat.name}
                          </a>
                          <ul className="mt-2 space-y-1">
                            {cat.subcategories
                              .slice(0, 5)
                              .map((sub: { id: string; name: string }) => (
                                <li key={sub.id}>
                                  <a
                                    href={`/products?subcategoryId=${sub.id}`}
                                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    onClick={() => setShowCategories(false)}
                                  >
                                    {sub.name}
                                  </a>
                                </li>
                              ))}
                            {cat.subcategories.length > 5 && (
                              <li>
                                <a
                                  href={`/products?categoryId=${cat.id}`}
                                  className="text-sm text-primary hover:underline"
                                  onClick={() => setShowCategories(false)}
                                >
                                  View all ({cat.subcategories.length})
                                </a>
                              </li>
                            )}
                          </ul>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Category Quick Links */}
            <span className="text-sm text-white/90 hidden lg:block font-medium">
              Shop by category
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-[#1a2847] max-h-[calc(100vh-64px)] overflow-y-auto">
          <div className="container py-4 space-y-4">
            {/* Mobile Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/70" />
              <Input
                type="search"
                placeholder="Search for products..."
                className="w-full pl-10 pr-4 h-10 bg-white/10 border border-white/30 text-white placeholder:text-white/70"
              />
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex flex-col gap-2">
              <button
                onClick={() => {
                  void navigate({
                    to: "/products/all",
                    search: {
                      page: 1,
                      limit: 20,
                      sortBy: "createdAt" as const,
                      sortOrder: "desc" as const,
                    },
                  });
                  setMobileMenuOpen(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white hover:bg-white/10 rounded-lg transition-colors text-left"
              >
                All Products
              </button>
              {navLinks.slice(1).map(({ to, label, search }) => (
                <Link
                  key={label}
                  to={to}
                  search={search}
                  className="px-4 py-2 text-sm font-medium text-white hover:bg-white/10 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Mobile Categories */}
            <div className="border-t border-white/10 pt-4">
              <button
                onClick={() => setShowCategories(!showCategories)}
                className="w-full flex items-center justify-between px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <span>All Categories</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showCategories ? "rotate-180" : ""}`}
                />
              </button>

              {showCategories && (
                <div className="mt-2 space-y-4 px-4">
                  {categories?.map(
                    (cat: {
                      id: string;
                      name: string;
                      subcategories: { id: string; name: string }[];
                    }) => (
                      <div key={cat.id}>
                        <a
                          href={`/products?categoryId=${cat.id}`}
                          className="font-medium text-sm text-white hover:text-[#1eb3e0] transition-colors block py-1"
                          onClick={() => {
                            setShowCategories(false);
                            setMobileMenuOpen(false);
                          }}
                        >
                          {cat.name}
                        </a>
                        <ul className="mt-1 ml-3 space-y-1">
                          {cat.subcategories
                            .slice(0, 3)
                            .map((sub: { id: string; name: string }) => (
                              <li key={sub.id}>
                                <a
                                  href={`/products?subcategoryId=${sub.id}`}
                                  className="text-xs text-white/70 hover:text-white transition-colors block py-0.5"
                                  onClick={() => {
                                    setShowCategories(false);
                                    setMobileMenuOpen(false);
                                  }}
                                >
                                  {sub.name}
                                </a>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cart Sidebar */}
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
