"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useApiData } from "@/hooks/useApiData";
import { useCheckout } from "@/hooks/useCheckout";
import { useDeliveryChoice } from "@/hooks/useDeliveryChoice";
import { useRequireSession } from "@/hooks/useRequireSession";
import { api, toMessage } from "@/libs/api";
import { formatMoney } from "@/libs/money";
import type {
  PullItem,
  PullItemChange,
  PullList,
  PullStatus,
} from "@/types/PullList.model";
import CartSummary from "../cart/CartSummary.component";
import CreatedOrderNotice from "../cart/CreatedOrderNotice.component";
import DeliveryPicker from "../cart/DeliveryPicker.component";
import PaymentNote from "../cart/PaymentNote.component";
import Notice from "../ui/Notice.component";
import { card, primaryButton, secondaryButton } from "../ui/styles";
import PullItemCard from "./PullItemCard.component";
import SubscriptionList from "./SubscriptionList.component";

const GROUPS: { status: PullStatus; title: string; hint: string }[] = [
  {
    status: "RESERVED",
    title: "Apartados",
    hint: "No tienes que pagar ahora: los pagas al recogerlos en la tienda.",
  },
  {
    status: "PAYING",
    title: "Con pago en proceso",
    hint: "Aún no se confirma el pago. Abre el pedido para terminarlo o ver cómo va.",
  },
  {
    status: "PAID",
    title: "Pagados",
    hint: "Ya son tuyos. Te los entregamos cuando lleguen a la tienda.",
  },
  {
    status: "SKIPPED",
    title: "Omitidos",
    hint: "No los pagas ni los pedimos para ti.",
  },
  {
    status: "MISSED",
    title: "Se pasó la fecha límite",
    hint: "No se pagaron a tiempo. Abre el cómic para ver si quedó alguna copia a la venta.",
  },
];

export default function PullListView() {
  useRequireSession("/mi-pull-list");
  const { data, error: loadError, reload, mutate } =
    useApiData<PullList>("/me/pull-list");
  const checkout = useCheckout();
  const delivery = useDeliveryChoice();
  const [excluded, setExcluded] = useState<ReadonlySet<number>>(new Set());
  const [savingId, setSavingId] = useState<number | null>(null);
  const [failure, setFailure] = useState<{ id: number; message: string } | null>(
    null,
  );
  // Un cambio a la vez: así dos respuestas no llegan en desorden.
  const saving = useRef(false);

  if (checkout.created) {
    return (
      <div className="space-y-6">
        <CreatedOrderNotice order={checkout.created} />
        <button
          type="button"
          onClick={checkout.dismiss}
          className={secondaryButton}
        >
          Volver a mi pull list
        </button>
      </div>
    );
  }

  const loadFailure = loadError && (
    <Notice tone="error">
      {loadError}{" "}
      <button
        type="button"
        onClick={reload}
        className="cursor-pointer font-bold underline"
      >
        Reintentar
      </button>
    </Notice>
  );

  if (!data) {
    return (
      loadFailure || (
        <p role="status" className="text-slate-500">
          Cargando tu pull list…
        </p>
      )
    );
  }

  if (data.items.length === 0 && data.subscriptions.length === 0) {
    return (
      <div className="space-y-6">
        {loadFailure}
        <div className="mx-auto max-w-lg py-16 text-center">
          <h2 className="mb-3 text-2xl font-black tracking-tight">
            Aún no sigues ninguna serie
          </h2>
          <p className="mb-8 text-slate-500">
            Elige tus series favoritas y aquí aparecerá cada número nuevo para
            que lo pagues antes de su fecha límite.
          </p>
          <Link href="/series" className={primaryButton}>
            Buscar series
          </Link>
        </div>
      </div>
    );
  }

  async function change(id: number, body: PullItemChange) {
    if (saving.current || checkout.pending) return;
    saving.current = true;
    setSavingId(id);
    setFailure(null);
    try {
      const updated = await api<PullItem>(`/me/pull-items/${id}`, {
        method: "PATCH",
        body,
        auth: true,
      });
      mutate((list) => ({
        ...list,
        items: list.items.map((item) => (item.id === id ? updated : item)),
      }));
    } catch (reason) {
      setFailure({ id, message: toMessage(reason) });
      // Quizá pasó su fecha límite o se pagó en otra pestaña.
      reload();
    }
    setSavingId(null);
    saving.current = false;
  }

  function toggle(id: number) {
    const next = new Set(excluded);
    if (!next.delete(id)) next.add(id);
    setExcluded(next);
  }

  const cardProps = (item: PullItem) => ({
    item,
    saving: savingId === item.id,
    error: failure?.id === item.id ? failure.message : null,
    onChange: (body: PullItemChange) => void change(item.id, body),
  });

  // Las fechas ISO en UTC se ordenan como texto.
  const toPay = data.items
    .filter((item) => item.status === "TO_PAY")
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt));
  const selected = toPay.filter((item) => !excluded.has(item.id));

  async function pay() {
    if (!delivery.input) return;
    await checkout.submit("/me/pull-list/checkout", {
      ...delivery.input,
      itemIds: selected.map((item) => item.id),
    });
    reload();
  }

  return (
    <div className="space-y-16">
      {loadFailure}
      <section aria-labelledby="por-pagar" className="space-y-6">
        <h2 id="por-pagar" className="text-2xl font-black tracking-tight">
          Por pagar{toPay.length > 0 && ` (${toPay.length})`}
        </h2>
        {checkout.error && <Notice tone="error">{checkout.error}</Notice>}
        {toPay.length === 0 ? (
          <Notice tone="success">
            Estás al corriente: no tienes números por pagar. Cuando salga uno
            nuevo de tus series, aparecerá aquí.
          </Notice>
        ) : (
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-10">
              <ul className="space-y-4">
                {toPay.map((item) => (
                  <PullItemCard
                    key={item.id}
                    {...cardProps(item)}
                    payment={{
                      checked: !excluded.has(item.id),
                      onToggle: () => toggle(item.id),
                    }}
                  />
                ))}
              </ul>
              <DeliveryPicker choice={delivery} />
            </div>
            <PaymentSummary
              items={selected}
              discountPercent={data.discountPercent}
              shippingCents={delivery.shippingCents}
              missingAddress={!delivery.input}
              saving={savingId !== null}
              pending={checkout.pending}
              onPay={pay}
            />
          </div>
        )}
      </section>

      {GROUPS.map(({ status, title, hint }) => {
        const items = data.items.filter((item) => item.status === status);
        if (items.length === 0) return null;
        const id = `grupo-${status.toLowerCase()}`;
        return (
          <section key={status} aria-labelledby={id} className="space-y-6">
            <div>
              <h2 id={id} className="text-2xl font-black tracking-tight">
                {title} ({items.length})
              </h2>
              <p className="mt-1 text-sm text-slate-500">{hint}</p>
            </div>
            <ul className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
              {items.map((item) => (
                <PullItemCard key={item.id} {...cardProps(item)} />
              ))}
            </ul>
          </section>
        );
      })}

      <SubscriptionList
        subscriptions={data.subscriptions}
        onRemoved={reload}
      />
    </div>
  );
}

function PaymentSummary({
  items,
  discountPercent,
  shippingCents,
  missingAddress,
  saving,
  pending,
  onPay,
}: {
  items: PullItem[];
  discountPercent: number;
  shippingCents: number;
  missingAddress: boolean;
  saving: boolean;
  pending: boolean;
  onPay: () => Promise<void>;
}) {
  const subtotalCents = items.reduce(
    (total, item) => total + item.unitPriceCents * item.quantity,
    0,
  );

  return (
    <aside
      className={`${card} space-y-6 lg:sticky lg:top-28`}
      aria-label="Resumen del pago"
    >
      {items.length === 0 ? (
        <p className="text-sm text-slate-600">
          Marca al menos un número para pagar.
        </p>
      ) : (
        <>
          <p className="text-sm font-bold">
            {items.length === 1
              ? "1 número elegido"
              : `${items.length} números elegidos`}
          </p>
          <CartSummary
            subtotalCents={subtotalCents}
            shippingCents={shippingCents}
          />
          {discountPercent > 0 && (
            <p className="text-sm font-bold text-emerald-700">
              Los precios ya incluyen tu {discountPercent}% de descuento.
            </p>
          )}
          {missingAddress && (
            <p className="text-sm text-slate-600">
              Falta tu dirección de envío.
            </p>
          )}
        </>
      )}
      <button
        type="button"
        disabled={pending || saving || items.length === 0 || missingAddress}
        onClick={onPay}
        className={`${primaryButton} w-full`}
      >
        {pending
          ? "Creando pedido…"
          : items.length === 0
            ? "Pagar"
            : `Pagar ${formatMoney(subtotalCents + shippingCents)}`}
      </button>
      <PaymentNote />
    </aside>
  );
}
