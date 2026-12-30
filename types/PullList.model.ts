import type { SeriesRef } from "./Series.model";

/**
 * TO_PAY: falta pagarlo antes de `closesAt`. PAYING: pedido abierto sin confirmar.
 * RESERVED: cliente de confianza, paga al recoger. MISSED: el corte pasó sin pago.
 */
export type PullStatus =
  | "TO_PAY"
  | "PAYING"
  | "PAID"
  | "RESERVED"
  | "SKIPPED"
  | "MISSED";

export interface PullCover {
  id: number;
  name: string;
  imageUrl: string | null;
  unitPriceCents: number;
}

export interface PullItem {
  id: number;
  status: PullStatus;
  quantity: number;
  editable: boolean; // admite cambiar portada o cantidad, omitir y restaurar
  closesAt: string;
  releaseDate: string | null;
  product: { id: number; title: string; slug: string; arrived: boolean };
  variant: { id: number; name: string; imageUrl: string | null };
  covers: PullCover[]; // las elegibles, incluida la actual
  unitPriceCents: number; // con el descuento de pull list aplicado
  orderId: number | null;
}

export interface PullItemChange {
  variantId?: number;
  quantity?: number;
  skipped?: boolean;
}

export interface Subscription {
  id: number;
  quantity: number;
  series: SeriesRef;
}

export interface PullList {
  discountPercent: number;
  items: PullItem[];
  subscriptions: Subscription[];
}
