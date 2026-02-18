import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/utils/error";
import {
  clearGuestCart,
  getGuestCart,
  removeFromGuestCart,
  updateGuestCartQuantity,
  type GuestCartItem,
} from "@/utils/guest-cart";
import { client } from "@/utils/orpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";

// Type for authenticated cart items from API
interface AuthenticatedCartItem {
  id: string;
  quantity: number;
  product: {
    name: string;
    thumbnailUrl: string | null;
    price: string;
    salePrice: string | null;
  };
  currentPrice?: string;
  isAvailable: boolean;
  availableStock: number;
  vendorName: string;
}

// Type guard to check if item is authenticated cart item
function isAuthenticatedCartItem(
  item: CartItem,
): item is AuthenticatedCartItem {
  return "product" in item && "isAvailable" in item;
}

// Union type for all cart items
type CartItem = AuthenticatedCartItem | GuestCartItem;

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartSidebar({ isOpen, onClose }: CartSidebarProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const isAuthenticated = !!session?.user;

  // Guest cart state
  const [guestCartItems, setGuestCartItems] = useState<GuestCartItem[]>([]);

  // Track input values for each cart item
  const [quantityInputs, setQuantityInputs] = useState<Record<string, string>>(
    {},
  );

  // Load guest cart on mount and when cart updates
  useEffect(() => {
    if (!isAuthenticated && isOpen) {
      setGuestCartItems(getGuestCart());
    }

    const handleGuestCartUpdate = () => {
      if (!isAuthenticated) {
        setGuestCartItems(getGuestCart());
      }
    };

    window.addEventListener("guestCartUpdated", handleGuestCartUpdate);
    return () =>
      window.removeEventListener("guestCartUpdated", handleGuestCartUpdate);
  }, [isAuthenticated, isOpen]);

  // Fetch cart data for authenticated users
  const {
    data: cartData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => await client.cart.getCart(),
    enabled: isAuthenticated && isOpen,
    refetchOnWindowFocus: true,
  });

  // Mutations
  const updateQuantityMutation = useMutation({
    mutationFn: async ({
      cartItemId,
      quantity,
    }: {
      cartItemId: string;
      quantity: number;
    }) => {
      return await client.cart.updateQuantity({ cartItemId, quantity });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "updating cart quantity"));
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (cartItemId: string) => {
      return await client.cart.removeItem({ cartItemId });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Item removed from cart");
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "removing item from cart"));
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      return await client.cart.clearCart();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Cart cleared");
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "clearing your cart"));
    },
  });

  const updateQuantity = (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateQuantityMutation.mutate({ cartItemId, quantity: newQuantity });
  };

  const removeItem = (cartItemId: string) => {
    removeItemMutation.mutate(cartItemId);
  };

  const clearCart = () => {
    clearCartMutation.mutate();
  };

  // Calculate cart summary based on auth status
  const cart = isAuthenticated ? cartData?.cart : null;
  const cartItems = isAuthenticated
    ? ((cart?.items as AuthenticatedCartItem[] | undefined) ?? [])
    : guestCartItems;

  const subtotal = isAuthenticated
    ? parseFloat(cartData?.subtotal || "0")
    : guestCartItems.reduce(
        (sum, item) => sum + parseFloat(item.price) * item.quantity,
        0,
      );

  const hasUnavailableItems = isAuthenticated
    ? cartData?.hasUnavailableItems || false
    : false; // Guest cart doesn't have real-time stock validation

  const shipping = subtotal > 0 ? (subtotal >= 5000 ? 0 : 100) : 0;
  const total = subtotal + shipping;

  // Guest cart operations
  const handleGuestUpdateQuantity = (
    productId: string,
    newQuantity: number,
  ) => {
    if (newQuantity < 1) return;
    updateGuestCartQuantity(productId, newQuantity);
    setGuestCartItems(getGuestCart());
  };

  const handleGuestRemoveItem = (productId: string) => {
    removeFromGuestCart(productId);
    setGuestCartItems(getGuestCart());
    toast.success("Item removed from cart");
  };

  const handleGuestClearCart = () => {
    clearGuestCart();
    setGuestCartItems([]);
    toast.success("Cart cleared");
  };

  // Handle quantity input change (allow any typing)
  const handleQuantityInputChange = (itemId: string, value: string) => {
    setQuantityInputs((prev) => ({ ...prev, [itemId]: value }));
  };

  // Clamp quantity to available stock
  const clampQuantity = (
    itemId: string,
    inputVal: string,
    maxStock: number,
    isGuest: boolean,
  ) => {
    const numValue = parseInt(inputVal) || 1;
    const clampedValue = Math.max(1, Math.min(maxStock, numValue));

    // Update the input display
    setQuantityInputs((prev) => ({
      ...prev,
      [itemId]: clampedValue.toString(),
    }));

    // Update the cart
    if (isGuest) {
      handleGuestUpdateQuantity(itemId, clampedValue);
    } else {
      updateQuantity(itemId, clampedValue);
    }
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full bg-white dark:bg-[#1a2a3d] z-50 shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        } w-full sm:w-[480px] md:w-[520px] lg:w-[560px] flex flex-col`}
      >
        {/* Header */}
        <div className="bg-[#1a2847] text-white px-4 sm:px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5" />
            <div>
              <h2 className="text-lg font-semibold">Shopping Cart</h2>
              <p className="text-sm text-white/70">
                {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/10 rounded-lg"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 dark:text-gray-400">
                Loading cart...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <p className="text-red-600 dark:text-red-400 mb-4">
                Failed to load cart
              </p>
              <Button
                onClick={() =>
                  void queryClient.invalidateQueries({ queryKey: ["cart"] })
                }
                className="bg-[#1e5a96] hover:bg-[#1e5a96]/90 text-white"
              >
                Retry
              </Button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <ShoppingBag className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Your cart is empty
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Add items to get started
              </p>
              <Button
                onClick={() => {
                  onClose();
                  void setTimeout(() => {
                    void navigate({ to: "/" });
                  }, 100);
                }}
                className="bg-[#1e5a96] hover:bg-[#1e5a96]/90 text-white"
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Stock warning banner */}
              {hasUnavailableItems && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="w-full">
                    <h4 className="font-medium text-amber-900 dark:text-amber-200 text-sm">
                      Stock Availability Issue
                    </h4>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-1 mb-2">
                      The following items have stock issues:
                    </p>
                    <ul className="space-y-1.5">
                      {cartItems
                        .filter(
                          (item: CartItem): item is AuthenticatedCartItem => {
                            if (
                              isAuthenticated &&
                              isAuthenticatedCartItem(item)
                            ) {
                              return (
                                !item.isAvailable ||
                                item.availableStock < item.quantity
                              );
                            }
                            return false;
                          },
                        )
                        .map((item: AuthenticatedCartItem) => {
                          const itemName = item.product.name;
                          const isOutOfStock = !item.isAvailable;
                          const availableStock = item.availableStock;

                          return (
                            <li
                              key={item.id}
                              className="text-sm text-amber-700 dark:text-amber-300 flex items-start gap-2"
                            >
                              <span className="mt-1">•</span>
                              <span>
                                <strong>{itemName}</strong>:{" "}
                                {isOutOfStock ? (
                                  <span>
                                    Out of stock (requested: {item.quantity})
                                  </span>
                                ) : (
                                  <span>
                                    Only {availableStock} available (requested:{" "}
                                    {item.quantity})
                                  </span>
                                )}
                              </span>
                            </li>
                          );
                        })}
                    </ul>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-2">
                      Please adjust quantities to proceed with checkout.
                    </p>
                  </div>
                </div>
              )}

              {cartItems.map((item: CartItem) => {
                // Handle both guest and authenticated cart items
                const isGuestItem = !isAuthenticated;
                const itemId = isGuestItem
                  ? (item as GuestCartItem).productId
                  : (item as AuthenticatedCartItem).id;
                const itemName = isGuestItem
                  ? (item as GuestCartItem).name
                  : (item as AuthenticatedCartItem).product.name;
                const itemImage = isGuestItem
                  ? (item as GuestCartItem).thumbnailUrl
                  : (item as AuthenticatedCartItem).product.thumbnailUrl;
                const itemPrice = isGuestItem
                  ? (item as GuestCartItem).price
                  : (item as AuthenticatedCartItem).currentPrice ||
                    (item as AuthenticatedCartItem).product.salePrice ||
                    (item as AuthenticatedCartItem).product.price;
                const itemVendor = isGuestItem
                  ? (item as GuestCartItem).vendorName
                  : (item as AuthenticatedCartItem).vendorName;

                const availableStock = isGuestItem
                  ? 999
                  : (item as AuthenticatedCartItem).availableStock;
                const isOutOfStock = isGuestItem ? false : availableStock === 0;
                const exceedsStock = isGuestItem
                  ? false
                  : availableStock < item.quantity && availableStock > 0;

                // Display available stock instead of requested quantity when stock is limited
                const displayQuantity = exceedsStock
                  ? availableStock
                  : item.quantity;

                return (
                  <div
                    key={itemId}
                    className={`flex gap-4 p-3 sm:p-4 rounded-xl border ${
                      isOutOfStock
                        ? "border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10"
                        : exceedsStock
                          ? "border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10"
                          : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                    } hover:shadow-md transition-shadow`}
                  >
                    {/* Product Image */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-gray-200 dark:bg-gray-700 shrink-0 overflow-hidden relative">
                      {itemImage ? (
                        <img
                          src={itemImage}
                          alt={itemName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      {(isOutOfStock || exceedsStock) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-xs font-semibold text-center px-2">
                            {isOutOfStock
                              ? "Out of Stock"
                              : `${availableStock} Available`}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm sm:text-base text-gray-900 dark:text-white truncate mb-1">
                        {itemName}
                      </h3>
                      {itemVendor && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          by {itemVendor}
                        </p>
                      )}

                      {/* Stock warning */}
                      {exceedsStock && !isOutOfStock && !isGuestItem && (
                        <div className="flex items-center gap-1 mb-2">
                          <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <p className="text-xs text-amber-700 dark:text-amber-300">
                            Quantity adjusted: Only {availableStock} available
                            (you requested {item.quantity})
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-4">
                        {/* Price */}
                        <p className="text-base sm:text-lg font-semibold text-[#1e5a96] dark:text-[#1eb3e0]">
                          ৳
                          {(
                            parseFloat(itemPrice) * displayQuantity
                          ).toLocaleString()}
                        </p>

                        {/* Quantity Controls and Remove Button */}
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-300 dark:border-gray-600">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                isGuestItem
                                  ? handleGuestUpdateQuantity(
                                      itemId,
                                      displayQuantity - 1,
                                    )
                                  : updateQuantity(itemId, displayQuantity - 1)
                              }
                              disabled={
                                displayQuantity <= 1 ||
                                (!isGuestItem &&
                                  updateQuantityMutation.isPending)
                              }
                              className="h-8 w-8 text-gray-600 dark:text-gray-300 hover:text-[#1e5a96] dark:hover:text-[#1eb3e0] disabled:opacity-50"
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <input
                              type="number"
                              value={quantityInputs[itemId] ?? displayQuantity}
                              onChange={(e) =>
                                handleQuantityInputChange(
                                  itemId,
                                  e.target.value,
                                )
                              }
                              onBlur={() =>
                                clampQuantity(
                                  itemId,
                                  quantityInputs[itemId] ??
                                    displayQuantity.toString(),
                                  availableStock,
                                  isGuestItem,
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  clampQuantity(
                                    itemId,
                                    quantityInputs[itemId] ??
                                      displayQuantity.toString(),
                                    availableStock,
                                    isGuestItem,
                                  );
                                  e.currentTarget.blur();
                                }
                              }}
                              disabled={
                                !isGuestItem && updateQuantityMutation.isPending
                              }
                              className="text-sm font-medium w-12 text-center text-gray-900 dark:text-white bg-transparent border-0 focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                isGuestItem
                                  ? handleGuestUpdateQuantity(
                                      itemId,
                                      displayQuantity + 1,
                                    )
                                  : updateQuantity(itemId, displayQuantity + 1)
                              }
                              disabled={
                                (!isGuestItem &&
                                  updateQuantityMutation.isPending) ||
                                (!isGuestItem &&
                                  displayQuantity >= availableStock)
                              }
                              className="h-8 w-8 text-gray-600 dark:text-gray-300 hover:text-[#1e5a96] dark:hover:text-[#1eb3e0] disabled:opacity-50"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>

                          {/* Remove Button */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              isGuestItem
                                ? handleGuestRemoveItem(itemId)
                                : removeItem(itemId)
                            }
                            disabled={
                              !isGuestItem && removeItemMutation.isPending
                            }
                            className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 h-auto"
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Clear Cart */}
              {cartItems.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={isAuthenticated ? clearCart : handleGuestClearCart}
                  disabled={!isAuthenticated && clearCartMutation.isPending}
                  className="w-full text-red-600 dark:text-red-400 border-red-300 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Cart
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Footer - Summary */}
        {cartItems.length > 0 && !isLoading && (
          <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-4 sm:px-6 py-4 space-y-3">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>৳{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Shipping</span>
                <span
                  className={
                    shipping === 0
                      ? "text-green-600 dark:text-green-400 font-medium"
                      : ""
                  }
                >
                  {shipping === 0 ? "FREE" : `৳${shipping}`}
                </span>
              </div>
              {subtotal > 0 && subtotal < 5000 && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Add ৳{(5000 - subtotal).toLocaleString()} more for free
                  shipping
                </p>
              )}
              <div className="flex justify-between text-base font-semibold text-gray-900 dark:text-white pt-2 border-t border-gray-300 dark:border-gray-600">
                <span>Total</span>
                <span className="text-[#1e5a96] dark:text-[#1eb3e0]">
                  ৳{total.toLocaleString()}
                </span>
              </div>
            </div>

            {!isAuthenticated ? (
              <Link to="/login" className="w-full">
                <Button className="w-full bg-[#1e5a96] hover:bg-[#1e5a96]/90 text-white h-11 text-base font-semibold">
                  Sign In to Checkout
                </Button>
              </Link>
            ) : (
              <Button
                className="w-full bg-[#1e5a96] hover:bg-[#1e5a96]/90 text-white h-11 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => {
                  onClose();
                  void navigate({ to: "/checkout" });
                }}
                disabled={hasUnavailableItems}
              >
                {hasUnavailableItems
                  ? "Fix Cart Issues"
                  : "Proceed to Checkout"}
              </Button>
            )}

            <Button
              variant="outline"
              className="w-full border-[#1e5a96] text-[#1e5a96] hover:bg-[#1e5a96]/5"
              onClick={() => {
                onClose();
                void setTimeout(() => {
                  void navigate({ to: "/" });
                }, 100);
              }}
            >
              Continue Shopping
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
