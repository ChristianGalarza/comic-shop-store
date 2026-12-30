"use client";

import Link from "next/link";
import { useApiData } from "@/hooks/useApiData";
import { useRequireSession } from "@/hooks/useRequireSession";
import { formatDateTime } from "@/libs/dates";
import { formatMoney } from "@/libs/money";
import type { Order } from "@/types/Order.model";
import Notice from "../ui/Notice.component";
import { card, primaryButton } from "../ui/styles";
import StatusBadge from "./StatusBadge.component";

export default function OrderList() {
  useRequireSession("/mis-pedidos");
  const { data: orders, error, reload } = useApiData<Order[]>("/me/orders");

  if (error) {
    return (
      <Notice tone="error">
        {error}{" "}
        <button
          type="button"
          onClick={reload}
          className="cursor-pointer font-bold underline"
        >
          Reintentar
        </button>
      </Notice>
    );
  }
  if (!orders) {
    return (
      <p role="status" className="text-slate-500">
        Cargando tus pedidos…
      </p>
    );
  }
  if (orders.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="mb-8 text-slate-500">Aún no tienes pedidos.</p>
        <Link href="/catalogo" className={primaryButton}>
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li
          key={order.id}
          className={`${card} relative flex flex-wrap items-center justify-between gap-6 transition-colors hover:border-indigo-200`}
        >
          <div className="min-w-0">
            <Link
              href={`/mis-pedidos/${order.id}`}
              className="text-lg font-black tracking-tight after:absolute after:inset-0 hover:text-brand-primary"
            >
              Pedido #{order.id}
            </Link>
            <p className="mt-1 text-xs text-slate-500">
              {formatDateTime(order.createdAt)}
              {order.isPreorder && " · Preventa"}
              {order.deliveryMethod === "PICKUP" && " · Recoger en tienda"}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {order.items
                .map((item) => `${item.quantity} × ${item.title}`)
                .join(", ")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="font-black text-brand-primary">
              {formatMoney(order.totalCents)}
            </span>
            <StatusBadge order={order} />
          </div>
        </li>
      ))}
    </ul>
  );
}
