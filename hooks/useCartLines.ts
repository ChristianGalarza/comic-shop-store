"use client";

import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/app/components/providers/CartProvider.component";
import { toMessage } from "@/libs/api";
import { maxQuantity, readCart, writeCart } from "@/libs/cart";
import { getCartVariants } from "@/libs/catalog";
import type { CartVariant } from "@/types/Product.model";

export interface CartLine {
  variant: CartVariant;
  quantity: number;
}

/**
 * Ajusta el carrito guardado a lo que la API dice que existe. Los agotados se
 * conservan: la vista los marca y el cliente decide si los quita.
 */
function reconcile(
  requestedIds: string,
  variants: Map<number, CartVariant>,
): string[] {
  const requested = new Set(requestedIds.split(",").map(Number));
  const notices: string[] = [];
  let removed = 0;

  const next = readCart().flatMap((item) => {
    if (!requested.has(item.variantId)) return [item];
    const variant = variants.get(item.variantId);
    if (!variant) {
      removed += 1;
      return [];
    }
    const max = maxQuantity(variant.available);
    if (max === 0 || item.quantity <= max) return [item];
    notices.push(
      `Ajustamos “${variant.product.title}” a ${max} ${max === 1 ? "pieza" : "piezas"}: es lo que queda disponible.`,
    );
    return [{ ...item, quantity: max }];
  });

  if (removed > 0) {
    notices.push(
      removed === 1
        ? "Quitamos un artículo de tu carrito porque ya no está a la venta."
        : `Quitamos ${removed} artículos de tu carrito porque ya no están a la venta.`,
    );
  }
  if (notices.length > 0) writeCart(next);
  return notices;
}

export function useCartLines() {
  const { items, hydrated } = useCart();
  const [variants, setVariants] = useState<Map<number, CartVariant>>(new Map());
  const [notices, setNotices] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const ids = items
    .map((item) => item.variantId)
    .sort((a, b) => a - b)
    .join(",");

  useEffect(() => {
    if (!ids) return;
    let active = true;
    getCartVariants(ids).then(
      (data) => {
        if (!active) return;
        const loaded = new Map(data.map((variant) => [variant.id, variant]));
        const found = reconcile(ids, loaded);
        if (found.length > 0) setNotices((previous) => [...previous, ...found]);
        setVariants(loaded);
        setError(null);
      },
      (reason: unknown) => {
        if (active) setError(toMessage(reason));
      },
    );
    return () => {
      active = false;
    };
  }, [ids, attempt]);

  const reload = useCallback(() => {
    setError(null);
    setAttempt((value) => value + 1);
  }, []);

  const lines: CartLine[] = items.flatMap(({ variantId, quantity }) => {
    const variant = variants.get(variantId);
    return variant ? [{ variant, quantity }] : [];
  });

  const complete = lines.length === items.length;
  const status = !hydrated
    ? "loading"
    : items.length === 0
      ? "empty"
      : complete
        ? "ready"
        : error
          ? "error"
          : "loading";

  const preorders = lines.filter((line) => line.variant.product.isPreorder);

  return {
    status,
    lines,
    notices,
    error,
    reload,
    subtotalCents: lines.reduce(
      (total, { variant, quantity }) => total + variant.priceCents * quantity,
      0,
    ),
    isMixed: preorders.length > 0 && preorders.length < lines.length,
    // También si otra pestaña subió la cantidad por encima de lo disponible.
    hasUnavailable: lines.some(
      ({ variant, quantity }) => quantity > maxQuantity(variant.available),
    ),
  } as const;
}
