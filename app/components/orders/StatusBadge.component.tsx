import { isPartlyDispatched } from "@/libs/orders";
import type { Order, OrderStatus } from "@/types/Order.model";

const STATUS: Record<OrderStatus, { label: string; style: string }> = {
  PENDING: { label: "Pago pendiente", style: "bg-amber-100 text-amber-900" },
  PAID: { label: "Pagado", style: "bg-indigo-100 text-indigo-900" },
  SHIPPED: { label: "Enviado", style: "bg-sky-100 text-sky-900" },
  DELIVERED: { label: "Entregado", style: "bg-emerald-100 text-emerald-900" },
  CANCELLED: { label: "Cancelado", style: "bg-slate-200 text-slate-700" },
};

function badgeLabel(order: Order): string {
  if (isPartlyDispatched(order)) return "Pagado · entrega parcial";
  if (order.status === "SHIPPED" && order.deliveryMethod === "PICKUP") {
    return "Listo para recoger";
  }
  return STATUS[order.status].label;
}

export default function StatusBadge({ order }: { order: Order }) {
  return (
    <span
      className={`inline-block rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-widest ${STATUS[order.status].style}`}
    >
      {badgeLabel(order)}
    </span>
  );
}
