import { z } from "zod";

// Guest cart utilities using localStorage

const guestCartSchema = z.array(
  z.object({
    id: z.string(), // product ID
    productId: z.string(),
    name: z.string(),
    price: z.string(),
    thumbnailUrl: z.string().nullable(),
    quantity: z.number(),
    vendorName: z.string().optional(),
  }),
);

export type GuestCartItem = z.infer<typeof guestCartSchema>[number];

const CART_STORAGE_KEY = "guestCart";

export function getGuestCart(): GuestCartItem[] {
  try {
    const cart = localStorage.getItem(CART_STORAGE_KEY);
    return cart ? guestCartSchema.parse(JSON.parse(cart)) : [];
  } catch (error) {
    console.error("Error reading guest cart:", error);
    return [];
  }
}

export function saveGuestCart(items: GuestCartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    // Dispatch event for cart updates
    window.dispatchEvent(new Event("guestCartUpdated"));
  } catch (error) {
    console.error("Error saving guest cart:", error);
  }
}

export function addToGuestCart(item: {
  productId: string;
  name: string;
  price: string;
  thumbnailUrl: string | null;
  quantity: number;
  vendorName?: string;
}): void {
  const cart = getGuestCart();
  const existingItem = cart.find((i) => i.productId === item.productId);

  if (existingItem) {
    existingItem.quantity += item.quantity;
  } else {
    cart.push({
      id: item.productId,
      ...item,
    });
  }

  saveGuestCart(cart);
}

export function updateGuestCartQuantity(
  productId: string,
  quantity: number,
): void {
  const cart = getGuestCart();
  const item = cart.find((i) => i.productId === productId);

  if (item) {
    item.quantity = quantity;
    saveGuestCart(cart);
  }
}

export function removeFromGuestCart(productId: string): void {
  const cart = getGuestCart();
  const filtered = cart.filter((i) => i.productId !== productId);
  saveGuestCart(filtered);
}

export function clearGuestCart(): void {
  localStorage.removeItem(CART_STORAGE_KEY);
  window.dispatchEvent(new Event("guestCartUpdated"));
}

export function getGuestCartCount(): number {
  const cart = getGuestCart();
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}
