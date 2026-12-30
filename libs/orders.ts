import type { Order, OrderItem } from "@/types/Order.model";

/** Artículos que ya salieron o se prepararon: un pedido puede entregarse por partes. */
export function dispatchedItems(order: Pick<Order, "items">): OrderItem[] {
  return order.items.filter((item) => item.delivery !== null);
}

/** Sigue pagado porque faltan artículos, pero una parte ya salió. */
export function isPartlyDispatched(
  order: Pick<Order, "status" | "items">,
): boolean {
  return order.status === "PAID" && dispatchedItems(order).length > 0;
}
