"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useApiData } from "@/hooks/useApiData";
import { useCartLines } from "@/hooks/useCartLines";
import { useRequireSession } from "@/hooks/useRequireSession";
import { ApiError, api, toMessage } from "@/libs/api";
import { formatMoney } from "@/libs/money";
import type { Address, AddressInput } from "@/types/Address.model";
import type { CreatedOrder } from "@/types/Order.model";
import AddressForm from "../account/AddressForm.component";
import AddressText from "../account/AddressText.component";
import { clearCart } from "../providers/CartProvider.component";
import Notice from "../ui/Notice.component";
import { card, primaryButton, textButton } from "../ui/styles";
import CartStatus from "./CartStatus.component";
import CartSummary from "./CartSummary.component";

export default function CheckoutView() {
  const session = useRequireSession("/checkout");
  const cart = useCartLines();
  const addresses = useApiData<Address[]>("/me/addresses");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState<CreatedOrder | null>(null);
  // `pending` llega con el siguiente render; el ref frena un doble clic inmediato.
  const sending = useRef(false);

  if (created) {
    return (
      <Notice tone="success">
        Creamos tu pedido #{created.orderId}. Te estamos llevando a la página de
        pago…{" "}
        <a href={created.checkoutUrl} className="font-bold underline">
          Ir a pagar
        </a>{" "}
        o{" "}
        <Link
          href={`/mis-pedidos/${created.orderId}`}
          className="font-bold underline"
        >
          ver el pedido
        </Link>
        .
      </Notice>
    );
  }

  if (!session) {
    return (
      <p role="status" className="text-slate-500">
        Comprobando tu sesión…
      </p>
    );
  }

  const list = addresses.data;
  // Una dirección recién creada no está en la lista hasta que recarga: mientras
  // tanto no hay selección, en vez de enviar el pedido a la predeterminada.
  const selected =
    selectedId === null
      ? (list?.find((address) => address.isDefault) ?? list?.[0])
      : list?.find((address) => address.id === selectedId);
  const showForm = addingAddress || list?.length === 0;
  const blocked = cart.isMixed || cart.hasUnavailable;

  async function addAddress(input: AddressInput) {
    const address = await api<Address>("/me/addresses", {
      method: "POST",
      body: input,
      auth: true,
    });
    setSelectedId(address.id);
    setAddingAddress(false);
    addresses.reload();
  }

  async function placeOrder(addressId: number) {
    if (sending.current) return;
    sending.current = true;
    setPending(true);
    setError(null);
    try {
      const order = await api<CreatedOrder>("/orders", {
        method: "POST",
        auth: true,
        body: {
          addressId,
          items: cart.lines.map(({ variant, quantity }) => ({
            variantId: variant.id,
            quantity,
          })),
        },
      });
      setCreated(order);
      clearCart();
      window.location.assign(order.checkoutUrl);
    } catch (reason) {
      const unanswered = reason instanceof ApiError && reason.status === 0;
      setError(
        unanswered
          ? "No recibimos respuesta de la tienda. Revisa “Mis pedidos” antes de intentarlo otra vez: el pedido pudo haberse creado."
          : toMessage(reason),
      );
      cart.reload();
      setPending(false);
      sending.current = false;
    }
  }

  return (
    <div className="space-y-6">
      {cart.notices.map((notice, index) => (
        <Notice key={index} tone="info">
          {notice}
        </Notice>
      ))}
      {error && <Notice tone="error">{error}</Notice>}

      {cart.status !== "ready" ? (
        <CartStatus
          status={cart.status}
          error={cart.error}
          onRetry={cart.reload}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[2fr_1fr]">
          <section aria-labelledby="direccion" className="space-y-6">
            <h2 id="direccion" className="text-2xl font-black tracking-tight">
              Dirección de envío
            </h2>
            {addresses.error && (
              <Notice tone="error">
                {addresses.error}{" "}
                <button
                  type="button"
                  onClick={addresses.reload}
                  className="cursor-pointer font-bold underline"
                >
                  Reintentar
                </button>
              </Notice>
            )}
            {!list && !addresses.error && (
              <p role="status" className="text-slate-500">
                Cargando tus direcciones…
              </p>
            )}
            {list && list.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="sr-only">Elige una dirección</legend>
                {list.map((address) => (
                  <label
                    key={address.id}
                    className="flex cursor-pointer gap-4 rounded-2xl border-2 border-slate-100 bg-white p-5 transition-colors hover:border-indigo-200 has-checked:border-brand-primary has-focus-visible:ring-2 has-focus-visible:ring-brand-primary/40"
                  >
                    <input
                      type="radio"
                      name="direccion"
                      checked={address.id === selected?.id}
                      onChange={() => setSelectedId(address.id)}
                      className="mt-1 accent-brand-primary"
                    />
                    <AddressText address={address} />
                  </label>
                ))}
              </fieldset>
            )}
            {showForm ? (
              <div className={card}>
                <h3 className="mb-6 font-black">Nueva dirección</h3>
                <AddressForm
                  submitLabel="Guardar dirección"
                  onSubmit={addAddress}
                  onCancel={
                    list?.length ? () => setAddingAddress(false) : undefined
                  }
                />
              </div>
            ) : (
              list && (
                <button
                  type="button"
                  onClick={() => setAddingAddress(true)}
                  className={textButton}
                >
                  Usar otra dirección
                </button>
              )
            )}
          </section>

          <aside className={`${card} space-y-6`} aria-label="Resumen">
            <ul className="space-y-3 text-sm">
              {cart.lines.map(({ variant, quantity }) => (
                <li key={variant.id} className="flex justify-between gap-4">
                  <span>
                    {quantity} × {variant.product.title}{" "}
                    <span className="text-slate-500">({variant.name})</span>
                  </span>
                  <span className="shrink-0">
                    {formatMoney(variant.priceCents * quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <CartSummary subtotalCents={cart.subtotalCents} />
            {blocked && (
              <Notice tone="warning">
                {cart.isMixed
                  ? "La preventa se paga en un pedido separado."
                  : "Hay artículos agotados en tu carrito."}{" "}
                <Link href="/carrito" className="font-bold underline">
                  Revisar carrito
                </Link>
              </Notice>
            )}
            <button
              type="button"
              disabled={pending || blocked || !selected || showForm}
              onClick={() => selected && placeOrder(selected.id)}
              className={`${primaryButton} w-full`}
            >
              {pending ? "Creando pedido…" : "Ir a pagar"}
            </button>
            <p className="text-xs leading-relaxed text-slate-500">
              Eliges cómo pagar en la página de Stripe. Esta tienda es una
              demostración y usa Stripe en modo prueba: no se hacen cobros
              reales.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
