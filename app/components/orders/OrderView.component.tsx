"use client";

import { useState } from "react";
import Link from "next/link";
import { useOrder } from "@/hooks/useOrder";
import { useRequireSession } from "@/hooks/useRequireSession";
import { ApiError, api, toMessage } from "@/libs/api";
import { formatDateTime } from "@/libs/dates";
import { formatMoney } from "@/libs/money";
import { dispatchedItems, isPartlyDispatched } from "@/libs/orders";
import type {
  Order,
  OrderDetail,
  OrderItemDelivery,
  PaymentMethod,
} from "@/types/Order.model";
import AddressText from "../account/AddressText.component";
import CartSummary from "../cart/CartSummary.component";
import ConfirmButton from "../ui/ConfirmButton.component";
import Notice from "../ui/Notice.component";
import ProductImage from "../ui/ProductImage.component";
import { card, primaryButton, textButton } from "../ui/styles";
import StatusBadge from "./StatusBadge.component";

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  CARD: "Tarjeta",
  OXXO: "OXXO",
  TRANSFER: "Transferencia",
  CASH: "Efectivo",
};

export default function OrderView({ id }: { id: number }) {
  useRequireSession(`/mis-pedidos/${id}`);
  const { order, error, polling, reload } = useOrder(id);

  if (error instanceof ApiError && error.status === 404) {
    return <Notice tone="error">No encontramos este pedido en tu cuenta.</Notice>;
  }

  const failure = error ? (
    <Notice tone="error">
      {toMessage(error)}{" "}
      <button
        type="button"
        onClick={reload}
        className="cursor-pointer font-bold underline"
      >
        Reintentar
      </button>
    </Notice>
  ) : null;

  if (!order) {
    return (
      failure ?? (
        <p role="status" className="text-slate-500">
          Cargando tu pedido…
        </p>
      )
    );
  }

  return (
    <div className="space-y-6">
      {failure}
      <div className="flex flex-wrap items-center gap-4" role="status">
        <StatusBadge order={order} />
        {order.isPreorder && (
          <span className="text-sm font-bold text-slate-500">Preventa</span>
        )}
      </div>

      {order.status === "PENDING" && (
        <PendingPayment order={order} polling={polling} reload={reload} />
      )}
      <Outcome order={order} />

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="articulos" className={card}>
          <h2 id="articulos" className="mb-6 font-black">
            Artículos
          </h2>
          <ul className="space-y-5">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-5">
                <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <ProductImage src={item.imageUrl} alt="" sizes="3.5rem" />
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <Link
                    href={`/producto/${item.productSlug}`}
                    className="font-bold hover:text-brand-primary"
                  >
                    {item.title}
                  </Link>
                  <p className="text-slate-500">
                    {item.quantity} × {formatMoney(item.unitPriceCents)}
                  </p>
                  {item.delivery ? (
                    <DeliveryStatus delivery={item.delivery} />
                  ) : (
                    isPartlyDispatched(order) && (
                      <p className="mt-1 text-slate-500">
                        Pendiente de entrega
                      </p>
                    )
                  )}
                </div>
                <span className="text-sm font-bold">
                  {formatMoney(item.unitPriceCents * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-slate-100 pt-6">
            <CartSummary
              subtotalCents={order.subtotalCents}
              shippingCents={order.shippingCents}
            />
            {order.paymentMethod && (
              <p className="mt-3 text-sm text-slate-500">
                Método de pago: {PAYMENT_LABELS[order.paymentMethod]}
              </p>
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="seguimiento" className={card}>
            <h2 id="seguimiento" className="mb-4 font-black">
              Seguimiento
            </h2>
            <Timeline order={order} />
          </section>
          <section aria-labelledby="entrega" className={card}>
            <h2 id="entrega" className="mb-4 font-black">
              {order.shippingAddress ? "Envío a" : "Entrega"}
            </h2>
            {order.shippingAddress ? (
              <AddressText address={order.shippingAddress} />
            ) : (
              <p className="text-sm text-slate-600">Recoger en tienda</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function DeliveryStatus({
  delivery: { method, carrier, trackingNumber, shippedAt, deliveredAt },
}: {
  delivery: OrderItemDelivery;
}) {
  const tracking = [
    carrier && `Paquetería: ${carrier}`,
    trackingNumber && `Guía: ${trackingNumber}`,
  ].filter(Boolean);
  let status = "Preparando el envío";
  if (deliveredAt) status = `Entregado el ${formatDateTime(deliveredAt)}`;
  else if (method === "PICKUP") status = "Listo para recoger en la tienda";
  else if (shippedAt) status = `Enviado el ${formatDateTime(shippedAt)}`;

  return (
    <div className="mt-1 break-words">
      <p
        className={`font-bold ${deliveredAt ? "text-emerald-700" : "text-sky-800"}`}
      >
        {status}
      </p>
      {tracking.length > 0 && (
        <p className="text-slate-600">{tracking.join(" · ")}</p>
      )}
    </div>
  );
}

function PendingPayment({
  order,
  polling,
  reload,
}: {
  order: OrderDetail;
  polling: boolean;
  reload: () => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setCancelling(true);
    setError(null);
    try {
      await api<Order>(`/me/orders/${order.id}/cancel`, {
        method: "POST",
        auth: true,
      });
    } catch (reason) {
      setError(toMessage(reason));
    }
    // También tras un error: el pedido pudo pagarse o vencer mientras tanto.
    reload();
    setCancelling(false);
  }

  return (
    <div className="space-y-6">
      {order.paymentMethod === "OXXO" ? (
        <Notice tone="warning">
          <strong>Elegiste pagar en OXXO.</strong> Paga en caja con la ficha que
          te dio Stripe antes de que venza. OXXO puede tardar hasta el siguiente
          día hábil en confirmar el pago; cuando lo haga, el pedido pasará a
          “Pagado”. Mientras la ficha siga vigente, el pedido no se puede
          cancelar; si vence sin pago, se cancela solo.
        </Notice>
      ) : (
        <Notice tone="warning">
          Aún no recibimos la confirmación de tu pago. Si ya pagaste, llegará en
          unos segundos. Si no, tienes hasta el{" "}
          {formatDateTime(order.expiresAt)} para pagar antes de que liberemos
          tus artículos.
        </Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap items-center gap-6">
        {order.checkoutUrl && (
          <a href={order.checkoutUrl} className={primaryButton}>
            Pagar {formatMoney(order.totalCents)}
          </a>
        )}
        {order.paymentMethod !== "OXXO" && (
          <ConfirmButton
            label="Cancelar pedido"
            question="¿Cancelar este pedido?"
            confirmLabel="Sí, cancelar"
            pending={cancelling}
            onConfirm={cancel}
          />
        )}
        {polling ? (
          <span className="text-xs text-slate-500">
            Actualizando el estado…
          </span>
        ) : (
          <button
            type="button"
            onClick={reload}
            className={textButton}
          >
            Actualizar estado
          </button>
        )}
      </div>
    </div>
  );
}

function paidMessage(order: Order): string {
  if (isPartlyDispatched(order)) {
    return `Tu pedido va por partes: ya preparamos o entregamos ${dispatchedItems(order).length} de ${order.items.length} artículos. Abajo ves cómo va cada uno.`;
  }
  if (order.deliveryMethod === "PICKUP") {
    return order.isPreorder
      ? "Podrás recoger tu preventa cuando llegue a la tienda."
      : "Estamos preparando tu pedido para que lo recojas en la tienda.";
  }
  return order.isPreorder
    ? "Enviaremos tu preventa cuando llegue a la tienda."
    : "Estamos preparando el envío.";
}

function Outcome({ order }: { order: Order }) {
  return (
    <>
      {order.status === "PAID" && (
        <Notice tone="success">
          Recibimos tu pago. {paidMessage(order)}
        </Notice>
      )}
      {order.status === "CANCELLED" && (
        <Notice tone="info">
          Este pedido se canceló.
          {order.cancelReason && ` Motivo: ${order.cancelReason}`}
        </Notice>
      )}
      {order.refundStatus === "MANUAL_PENDING" && (
        <Notice tone="warning">
          Tu reembolso está pendiente. Este pago no se puede devolver de forma
          automática, así que la tienda lo hará manualmente.
        </Notice>
      )}
      {order.refundStatus === "DONE" && (
        <Notice tone="success">
          {order.paymentMethod === "CARD"
            ? "Reembolsamos el pago a tu tarjeta. Tu banco puede tardar unos días en mostrarlo."
            : "La tienda ya hizo tu reembolso."}
        </Notice>
      )}
    </>
  );
}

function Timeline({ order }: { order: Order }) {
  const steps = [
    { label: "Pedido creado", date: order.createdAt },
    { label: "Pago recibido", date: order.paidAt },
    {
      label:
        order.deliveryMethod === "PICKUP" ? "Listo para recoger" : "Enviado",
      date: order.shippedAt,
    },
    { label: "Entregado", date: order.deliveredAt },
    { label: "Cancelado", date: order.cancelledAt },
  ];

  return (
    <ol className="space-y-3 text-sm">
      {steps.map(
        ({ label, date }) =>
          date && (
            <li key={label} className="flex justify-between gap-4">
              <span className="font-bold">{label}</span>
              <time dateTime={date} className="text-right text-slate-500">
                {formatDateTime(date)}
              </time>
            </li>
          ),
      )}
    </ol>
  );
}
