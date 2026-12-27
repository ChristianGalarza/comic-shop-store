"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import {
  maxQuantity,
  readCart,
  readServerCart,
  subscribeCart,
  writeCart,
  type CartItem,
} from "@/libs/cart";
import type { Variant } from "@/types/Product.model";

interface CartContextValue {
  items: CartItem[];
  count: number;
  /** false en el servidor y durante la hidratación: el carrito aún no se leyó. */
  hydrated: boolean;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  count: 0,
  hydrated: false,
});

export function useCart() {
  return useContext(CartContext);
}

/** Devuelve cuántas piezas se añadieron realmente, según lo disponible. */
export function addToCart(
  variant: Pick<Variant, "id" | "available">,
  quantity: number,
): number {
  const items = readCart();
  const current = items.find((item) => item.variantId === variant.id);
  const previous = current?.quantity ?? 0;
  const next = Math.min(previous + quantity, maxQuantity(variant.available));
  if (next <= previous) return 0;
  writeCart(
    current
      ? items.map((item) =>
          item === current ? { ...item, quantity: next } : item,
        )
      : [...items, { variantId: variant.id, quantity: next }],
  );
  return next - previous;
}

export function setCartQuantity(variantId: number, quantity: number) {
  writeCart(
    readCart().map((item) =>
      item.variantId === variantId ? { ...item, quantity } : item,
    ),
  );
}

export function removeFromCart(variantId: number) {
  writeCart(readCart().filter((item) => item.variantId !== variantId));
}

export function clearCart() {
  writeCart([]);
}

const subscribeNothing = () => () => {};

export default function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const items = useSyncExternalStore(subscribeCart, readCart, readServerCart);
  const hydrated = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  const value = useMemo(
    () => ({
      items,
      count: items.reduce((total, item) => total + item.quantity, 0),
      hydrated,
    }),
    [items, hydrated],
  );

  return <CartContext value={value}>{children}</CartContext>;
}
