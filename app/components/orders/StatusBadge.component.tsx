import type { OrderStatus } from "@/types/Order.model";

const STATUS: Record<OrderStatus, { label: string; style: string }> = {
  PENDING: { label: "Pago pendiente", style: "bg-amber-100 text-amber-900" },
  PAID: { label: "Pagado", style: "bg-indigo-100 text-indigo-900" },
  SHIPPED: { label: "Enviado", style: "bg-sky-100 text-sky-900" },
  DELIVERED: { label: "Entregado", style: "bg-emerald-100 text-emerald-900" },
  CANCELLED: { label: "Cancelado", style: "bg-slate-200 text-slate-700" },
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-widest ${STATUS[status].style}`}
    >
      {STATUS[status].label}
    </span>
  );
}
