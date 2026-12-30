import type { Address } from "./Address.model";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
export type PaymentMethod = "CARD" | "OXXO" | "TRANSFER" | "CASH";
export type DeliveryMethod = "SHIPPING" | "PICKUP";
export type RefundStatus = "NONE" | "DONE" | "MANUAL_PENDING";

export type DeliveryInput =
  | { deliveryMethod: "SHIPPING"; addressId: number }
  | { deliveryMethod: "PICKUP" };

export interface OrderItemDelivery {
  method: DeliveryMethod;
  carrier: string | null;
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export interface OrderItem {
  id: number;
  variantId: number;
  title: string;
  unitPriceCents: number;
  quantity: number;
  productSlug: string;
  imageUrl: string | null;
  delivery: OrderItemDelivery | null; // null = todavía no sale
}

export interface Order {
  id: number;
  status: OrderStatus;
  isPreorder: boolean;
  paymentMethod: PaymentMethod | null;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  deliveryMethod: DeliveryMethod;
  shippingAddress: Omit<Address, "id" | "isDefault"> | null; // null = recoger en tienda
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
