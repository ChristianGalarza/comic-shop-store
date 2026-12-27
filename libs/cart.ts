export interface CartItem {
  variantId: number;
  quantity: number;
}

export const MAX_PER_ITEM = 10;

const KEY = "zc-cart";
const EMPTY: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems = EMPTY;

export function maxQuantity(available: number): number {
  return Math.min(available, MAX_PER_ITEM);
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const { variantId, quantity } = value as Record<string, unknown>;
  return (
    Number.isInteger(variantId) &&
    Number.isInteger(quantity) &&
    (variantId as number) > 0 &&
    (quantity as number) > 0
  );
}

function parse(raw: string | null): CartItem[] {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return EMPTY;
    const quantities = new Map<number, number>();
    for (const item of value.filter(isCartItem)) {
      quantities.set(item.variantId, Math.min(item.quantity, MAX_PER_ITEM));
    }
    return Array.from(quantities, ([variantId, quantity]) => ({
      variantId,
      quantity,
    }));
  } catch {
    return EMPTY;
  }
}

/** Devuelve la misma referencia mientras localStorage no cambie. */
export function readCart(): CartItem[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parse(raw);
  }
  return cachedItems;
}

export function readServerCart(): CartItem[] {
  return EMPTY;
}

export function writeCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((notify) => notify());
}

export function subscribeCart(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}
