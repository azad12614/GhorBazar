import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/utils/orpc";
import { requireAuth } from "@/lib/auth-guards";
import { toast } from "sonner";
import { Loader2, Plus, MapPin, CreditCard, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AddressFormModal } from "@/components/account/address-form-modal";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PaymentTransactionModal } from "@/components/cart/payment-transaction-modal";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/utils/error";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({
    meta: [
      {
        title: "Checkout - Complete Your Order | GhorBazar",
      },
      {
        name: "description",
        content:
          "Complete your purchase securely. Cash on delivery available. Free shipping on orders above ৳5000. Fast delivery across Bangladesh.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  beforeLoad: async (opts) => {
    const session = await requireAuth({ context: opts.context });

    // Vendors cannot checkout - must use buyer profile
    if (session.user.role === "vendor") {
      toast.error("Please use a buyer account to checkout");
      throw redirect({ to: "/vendor/dashboard" });
    }

    return { session };
  },
});

type Address = {
  id: string;
  label: string;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  district: string;
  postalCode?: string | null;
  isDefault: boolean;
};

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string | null;
    price: string;
    salePrice: string | null;
  };
  currentPrice: string | null;
  priceAtAdd: string;
  isAvailable: boolean;
  availableStock: number;
  vendorName: string;
};

const PAYMENT_METHODS = [
  "cod",
  "bkash",
  "nagad",
  "rocket",
  "card",
  "bank_transfer",
] as const;
type PaymentMethod = (typeof PAYMENT_METHODS)[number];

function isPaymentMethod(val: string): val is PaymentMethod {
  return PAYMENT_METHODS.some((m) => m === val);
}

function toAddressArray(val: unknown): Address[] {
  if (!Array.isArray(val)) return [];
  return val.filter(
    (item): item is Address =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      "isDefault" in item,
  );
}

function toCartItemArray(val: unknown): CartItem[] {
  if (!Array.isArray(val)) return [];
  return val.filter(
    (item): item is CartItem =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      "quantity" in item,
  );
}

function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [notes, setNotes] = useState("");
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [transactionId, setTransactionId] = useState<string | undefined>();

  // Fetch session
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      return await authClient.getSession();
    },
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!sessionLoading && !session?.data?.user) {
      toast.error("Please login to checkout");
      void navigate({ to: "/login", search: { redirect: "/checkout" } });
    }
  }, [session, sessionLoading, navigate]);

  // Fetch merchant number for payment instructions
  const { data: merchantData } = useQuery({
    queryKey: ["merchant-number"],
    queryFn: () => client.order.getMerchantNumber(),
  });

  // Fetch buyer profile (includes addresses)
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["buyer", "profile"],
    queryFn: async () => {
      return await client.buyer.getProfile();
    },
    enabled: !!session?.data?.user,
  });

  // Fetch cart
  const { data: cartData, isLoading: cartLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      return await client.cart.getCart();
    },
    enabled: !!session?.data?.user,
  });

  // Set default address
  useEffect(() => {
    const addresses = toAddressArray(profile?.addresses);
    const first = addresses[0];
    if (first && !selectedAddressId) {
      const defaultAddress = addresses.find((addr) => addr.isDefault);
      setSelectedAddressId(defaultAddress?.id ?? first.id);
    }
  }, [profile?.addresses, selectedAddressId]);

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async () => {
      if (!selectedAddressId) {
        throw new Error("Please select a delivery address");
      }

      return await client.order.createOrder({
        deliveryAddressId: selectedAddressId,
        paymentMethod,
        notes: notes || undefined,
        transactionId,
      });
    },
    onSuccess: (data) => {
      // Clear cart cache
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      void queryClient.invalidateQueries({ queryKey: ["orders"] });

      // Navigate to order confirmation
      toast.success(data.message);
      void navigate({ to: `/order-confirmation/${data.orderId}` });
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "placing your order"));
    },
  });

  if (sessionLoading || profileLoading || cartLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const addresses = toAddressArray(profile?.addresses);
  const cart = cartData?.cart;
  const cartItems = toCartItemArray(cart?.items);
  const subtotal = parseFloat(cartData?.subtotal || "0");
  const hasUnavailableItems = cartData?.hasUnavailableItems || false;
  const shipping = subtotal > 0 ? (subtotal >= 5000 ? 0 : 100) : 0;
  const total = subtotal + shipping;

  // Check if cart is empty
  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Checkout", href: "/checkout" },
          ]}
        />
        <Card className="mt-8">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">
              Add items to your cart before checking out
            </p>
            <Button onClick={() => (window.location.href = "/products/all")}>
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // selectedAddress can be used later for validation or display

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/" },
          { label: "Checkout", href: "/checkout" },
        ]}
      />

      <h1 className="text-3xl font-bold mt-6 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Address & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {addresses.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    No delivery address found
                  </p>
                  <Button onClick={() => setShowAddressModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Address
                  </Button>
                </div>
              ) : (
                <>
                  <RadioGroup
                    value={selectedAddressId}
                    onValueChange={setSelectedAddressId}
                  >
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className={`flex items-start gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg border ${
                          selectedAddressId === address.id
                            ? "border-primary bg-primary/5"
                            : "border-border"
                        }`}
                      >
                        <RadioGroupItem
                          value={address.id}
                          id={address.id}
                          className="mt-1 shrink-0"
                        />
                        <Label
                          htmlFor={address.id}
                          className="flex-1 cursor-pointer min-w-0"
                        >
                          {/* Mobile Layout */}
                          <div className="block sm:hidden space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm">
                                {address.fullName}
                              </span>
                              {address.isDefault && (
                                <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {address.addressLine1}
                              {address.addressLine2 &&
                                `, ${address.addressLine2}`}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {address.district}, {address.city}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {address.postalCode || "N/A"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {address.phoneNumber}
                            </div>
                          </div>

                          {/* Desktop Layout */}
                          <div className="hidden sm:block space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-base">
                                {address.fullName}
                              </span>
                              {address.isDefault && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {address.addressLine1}
                              {address.addressLine2 &&
                                `, ${address.addressLine2}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {address.city}, {address.district}
                              {address.postalCode && ` - ${address.postalCode}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {address.phoneNumber}
                            </div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  <Button
                    variant="outline"
                    onClick={() => setShowAddressModal(true)}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Address
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Payment Method Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(val) => {
                  if (isPaymentMethod(val)) setPaymentMethod(val);
                }}
              >
                <div className="space-y-3">
                  {/* COD - Fully functional */}
                  <div
                    className={`flex items-start space-x-3 p-4 rounded-lg border cursor-pointer ${
                      paymentMethod === "cod"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod" className="flex-1 cursor-pointer">
                      <div className="font-semibold">
                        Cash on Delivery (COD)
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Pay with cash when you receive your order
                      </div>
                    </Label>
                  </div>

                  {/* bKash - Enabled with manual transaction ID */}
                  <div
                    className={`flex items-start space-x-3 p-4 rounded-lg border cursor-pointer ${
                      paymentMethod === "bkash"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem value="bkash" id="bkash" />
                    <Label htmlFor="bkash" className="flex-1 cursor-pointer">
                      <div className="font-semibold">bKash</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Pay via bKash mobile wallet
                      </div>
                    </Label>
                  </div>

                  {/* Nagad - Enabled with manual transaction ID */}
                  <div
                    className={`flex items-start space-x-3 p-4 rounded-lg border cursor-pointer ${
                      paymentMethod === "nagad"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem value="nagad" id="nagad" />
                    <Label htmlFor="nagad" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Nagad</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Pay via Nagad mobile wallet
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>

              {/* Order notes */}
              <div className="mt-6">
                <Label htmlFor="notes" className="text-sm font-medium">
                  Order Notes (Optional)
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Any special instructions for your order..."
                  value={notes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setNotes(e.target.value)
                  }
                  className="mt-2"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Cart items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img
                      src={item.product.thumbnailUrl || "/placeholder.png"}
                      alt={item.product.name}
                      className="h-16 w-16 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity}
                      </p>
                      <p className="text-sm font-semibold">
                        ৳
                        {parseFloat(
                          item.currentPrice ||
                            item.product.salePrice ||
                            item.product.price,
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">৳{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      `৳${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-2 border-t">
                  <span>Total</span>
                  <span>৳{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Warnings */}
              {hasUnavailableItems && (
                <div className="p-3 bg-destructive/10 text-destructive text-sm rounded">
                  Some items in your cart are unavailable
                </div>
              )}

              {/* Place Order Button */}
              <Button
                className="w-full"
                size="lg"
                disabled={
                  !selectedAddressId ||
                  hasUnavailableItems ||
                  cartItems.length === 0 ||
                  createOrderMutation.isPending
                }
                onClick={() => {
                  // Show payment modal for bKash/Nagad, direct submission for COD
                  if (paymentMethod === "bkash" || paymentMethod === "nagad") {
                    setShowPaymentModal(true);
                  } else {
                    createOrderMutation.mutate();
                  }
                }}
              >
                {createOrderMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  `Place Order - ৳${total.toFixed(2)}`
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                By placing this order, you agree to our Terms & Conditions
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Address Modal */}
      {showAddressModal && (
        <AddressFormModal
          address={null}
          onClose={() => setShowAddressModal(false)}
          isCheckout={true}
        />
      )}

      {/* Payment Transaction Modal */}
      {showPaymentModal &&
        (paymentMethod === "bkash" || paymentMethod === "nagad") && (
          <PaymentTransactionModal
            isOpen={showPaymentModal}
            onClose={() => setShowPaymentModal(false)}
            onSubmit={(txId) => {
              setTransactionId(txId);
              setShowPaymentModal(false);
              // Trigger order creation with transaction ID
              createOrderMutation.mutate();
            }}
            paymentMethod={paymentMethod}
            orderTotal={total}
            isLoading={createOrderMutation.isPending}
            merchantNumber={merchantData?.merchantNumber}
          />
        )}
    </div>
  );
}
