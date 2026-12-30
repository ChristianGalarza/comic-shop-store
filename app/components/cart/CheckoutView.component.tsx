"use client";

import Link from "next/link";
import { useCartLines } from "@/hooks/useCartLines";
import { useCheckout } from "@/hooks/useCheckout";
import { useDeliveryChoice } from "@/hooks/useDeliveryChoice";
import { useRequireSession } from "@/hooks/useRequireSession";
import { formatMoney } from "@/libs/money";
import type { DeliveryInput } from "@/types/Order.model";
import { clearCart } from "../providers/CartProvider.component";
import Notice from "../ui/Notice.component";
import { card, primaryButton } from "../ui/styles";
import CartStatus from "./CartStatus.component";
import CartSummary from "./CartSummary.component";
import CreatedOrderNotice from "./CreatedOrderNotice.component";
import DeliveryPicker from "./DeliveryPicker.component";
import PaymentNote from "./PaymentNote.component";

export default function CheckoutView() {
  const session = useRequireSession("/checkout");
  const cart = useCartLines();
  const delivery = useDeliveryChoice();
  const { created, error, pending, submit } = useCheckout();

  if (created) return <CreatedOrderNotice order={created} />;

  if (!session) {
    return (
      <p role="status" className="text-slate-500">
        Comprobando tu sesión…
      </p>
    );
  }

  const blocked = cart.isMixed || cart.hasUnavailable;

  async function placeOrder(input: DeliveryInput) {
    const placed = await submit("/orders", {
      ...input,
      items: cart.lines.map(({ variant, quantity }) => ({
        variantId: variant.id,
        quantity,
      })),
    });
    if (placed) clearCart();
    else cart.reload();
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
          <DeliveryPicker choice={delivery} />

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
            <CartSummary
              subtotalCents={cart.subtotalCents}
              shippingCents={delivery.shippingCents}
            />
            {blocked && (
              <Notice tone="warning">
                {cart.isMixed
                  ? "La preventa se paga en un pedido separado."
                  : "Hay artículos en tu carrito que ya no están disponibles."}{" "}
                <Link href="/carrito" className="font-bold underline">
                  Revisar carrito
                </Link>
              </Notice>
            )}
            <button
              type="button"
              disabled={pending || blocked || !delivery.input}
              onClick={() => delivery.input && placeOrder(delivery.input)}
              className={`${primaryButton} w-full`}
            >
              {pending ? "Creando pedido…" : "Ir a pagar"}
            </button>
            <PaymentNote />
          </aside>
        </div>
      )}
    </div>
  );
}
