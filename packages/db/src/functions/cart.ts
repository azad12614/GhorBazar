import { eq, and } from "drizzle-orm";
import { db } from "../index";
import { cart, cartItem } from "../schema/cart";
import { product } from "../schema/products";

/**
 * Get or create cart for user
 */
export async function getOrCreateCart(userId: string) {
  let userCart = await db.query.cart.findFirst({
    where: eq(cart.userId, userId),
    with: {
      items: {
        with: {
          product: {
            columns: {
              id: true,
              name: true,
              slug: true,
              thumbnailUrl: true,
              price: true,
              salePrice: true,
              stockQuantity: true,
              reservedStock: true,
              status: true,
              vendorId: true,
            },
            with: {
              vendor: {
                with: {
                  vendorProfile: {
                    columns: {
                      businessName: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!userCart) {
    const newCart = await db
      .insert(cart)
      .values({
        id: crypto.randomUUID(),
        userId,
      })
      .returning();

    userCart = await db.query.cart.findFirst({
      where: eq(cart.id, newCart[0]!.id),
      with: {
        items: {
          with: {
            product: {
              columns: {
                id: true,
                name: true,
                slug: true,
                thumbnailUrl: true,
                price: true,
                salePrice: true,
                stockQuantity: true,
                reservedStock: true,
                status: true,
                vendorId: true,
              },
              with: {
                vendor: {
                  with: {
                    vendorProfile: {
                      columns: {
                        businessName: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  return userCart;
}

/**
 * Add item to cart or update quantity if already exists
 */
export async function addToCart(
  userId: string,
  productId: string,
  quantity = 1,
) {
  // Get or create cart
  const userCart = await getOrCreateCart(userId);

  if (!userCart) {
    throw new Error("Failed to create cart");
  }

  // Get product details
  const productData = await db.query.product.findFirst({
    where: eq(product.id, productId),
  });

  if (!productData) {
    throw new Error("Product not found");
  }

  if (productData.status !== "active") {
    throw new Error("Product is not available");
  }

  // Check stock availability (including reserved stock)
  const availableStock =
    productData.stockQuantity - (productData.reservedStock || 0);

  // Check if item already in cart
  const existingItem = await db.query.cartItem.findFirst({
    where: and(
      eq(cartItem.cartId, userCart.id),
      eq(cartItem.productId, productId),
    ),
  });

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > availableStock) {
      throw new Error(`Only ${availableStock} units available`);
    }

    const updated = await db
      .update(cartItem)
      .set({
        quantity: newQuantity,
        updatedAt: new Date(),
      })
      .where(eq(cartItem.id, existingItem.id))
      .returning();

    return updated[0];
  }

  if (quantity > availableStock) {
    throw new Error(`Only ${availableStock} units available`);
  }

  const newItem = await db
    .insert(cartItem)
    .values({
      id: crypto.randomUUID(),
      cartId: userCart.id,
      productId,
      quantity,
      priceAtAdd: productData.price,
      salePriceAtAdd: productData.salePrice,
    })
    .returning();

  return newItem[0];
}

/**
 * Update cart item quantity
 */
export async function updateCartItemQuantity(
  userId: string,
  cartItemId: string,
  quantity: number,
) {
  if (quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }

  // Get cart item with product
  const item = await db.query.cartItem.findFirst({
    where: eq(cartItem.id, cartItemId),
    with: {
      cart: true,
      product: true,
    },
  });

  if (!item) {
    throw new Error("Cart item not found");
  }

  if (item.cart.userId !== userId) {
    throw new Error("Unauthorized");
  }

  // Check stock availability
  const availableStock =
    item.product.stockQuantity - (item.product.reservedStock || 0);

  if (quantity > availableStock) {
    throw new Error(`Only ${availableStock} units available`);
  }

  const updated = await db
    .update(cartItem)
    .set({
      quantity,
      updatedAt: new Date(),
    })
    .where(eq(cartItem.id, cartItemId))
    .returning();

  return updated[0];
}

/**
 * Remove item from cart
 */
export async function removeFromCart(userId: string, cartItemId: string) {
  // Verify ownership
  const item = await db.query.cartItem.findFirst({
    where: eq(cartItem.id, cartItemId),
    with: {
      cart: true,
    },
  });

  if (!item) {
    throw new Error("Cart item not found");
  }

  if (item.cart.userId !== userId) {
    throw new Error("Unauthorized");
  }

  await db.delete(cartItem).where(eq(cartItem.id, cartItemId));
}

/**
 * Clear entire cart
 */
export async function clearCart(userId: string) {
  const userCart = await db.query.cart.findFirst({
    where: eq(cart.userId, userId),
  });

  if (userCart) {
    await db.delete(cartItem).where(eq(cartItem.cartId, userCart.id));
  }
}

/**
 * Get cart with calculated totals
 */
export async function getCartWithTotals(userId: string) {
  const userCart = await getOrCreateCart(userId);

  if (!userCart?.items) {
    return {
      cart: userCart,
      itemCount: 0,
      subtotal: "0",
      hasUnavailableItems: false,
      hasPriceChanges: false,
    };
  }

  let subtotal = 0;
  let hasUnavailableItems = false;
  let hasPriceChanges = false;

  const itemsWithInfo = userCart.items.map((item) => {
    const currentPrice = Number.parseFloat(
      item.product.salePrice || item.product.price,
    );
    const priceAtAdd = Number.parseFloat(
      item.salePriceAtAdd || item.priceAtAdd,
    );

    // Calculate available stock
    const availableStock =
      item.product.stockQuantity - (item.product.reservedStock || 0);

    const itemTotal = currentPrice * item.quantity;
    subtotal += itemTotal;

    // Check if product is active and has enough stock
    const isAvailable =
      item.product.status === "active" && availableStock >= item.quantity;

    const priceChanged = currentPrice !== priceAtAdd;

    if (!isAvailable) hasUnavailableItems = true;
    if (priceChanged) hasPriceChanges = true;

    // Get vendor business name
    const vendorName =
      item.product.vendor?.vendorProfile?.businessName || "Unknown Vendor";

    return {
      ...item,
      currentPrice: currentPrice.toFixed(2),
      itemTotal: itemTotal.toFixed(2),
      isAvailable,
      priceChanged,
      availableStock,
      vendorName,
    };
  });

  return {
    cart: {
      ...userCart,
      items: itemsWithInfo,
    },
    itemCount: userCart.items.length,
    subtotal: subtotal.toFixed(2),
    hasUnavailableItems,
    hasPriceChanges,
  };
}

/**
 * Sync cart item prices with current product prices
 */
export async function syncCartPrices(userId: string) {
  const userCart = await getOrCreateCart(userId);

  if (!userCart?.items) {
    return;
  }

  for (const item of userCart.items) {
    await db
      .update(cartItem)
      .set({
        priceAtAdd: item.product.price,
        salePriceAtAdd: item.product.salePrice,
        updatedAt: new Date(),
      })
      .where(eq(cartItem.id, item.id));
  }
}
