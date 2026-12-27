import type { Address } from "./Address.model";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
export type PaymentMethod = "CARD" | "OXXO";
export type RefundStatus = "NONE" | "DONE" | "MANUAL_PENDING";

export interface OrderItem {
  id: number;
  variantId: number;
  title: string;
  unitPriceCents: number;
  quantity: number;
  productSlug: string;
  imageUrl: string | null;
}

export interface Order {
  id: number;
  status: OrderStatus;
  isPreorder: boolean;
  paymentMethod: PaymentMethod | null;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  shippingAddress: Omit<Address, "id" | "isDefault">;
  expiresAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refundStatus: RefundStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderDetail extends Order {
  checkoutUrl: string | null; // no nulo mientras el pedido se pueda pagar
}

export interface CreatedOrder {
  orderId: number;
  checkoutUrl: string;
}
