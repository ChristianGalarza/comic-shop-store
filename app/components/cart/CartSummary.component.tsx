import { SHIPPING_CENTS, formatMoney } from "@/libs/money";

/** Un envío de 0 es recoger en tienda: la tarifa de envío es fija. */
export default function CartSummary({
  subtotalCents,
  shippingCents = SHIPPING_CENTS,
}: {
  subtotalCents: number;
  shippingCents?: number;
}) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between text-slate-600">
        <dt>Subtotal</dt>
        <dd>{formatMoney(subtotalCents)}</dd>
      </div>
      <div className="flex justify-between text-slate-600">
        <dt>{shippingCents === 0 ? "Recoger en tienda" : "Envío"}</dt>
        <dd>{shippingCents === 0 ? "Gratis" : formatMoney(shippingCents)}</dd>
      </div>
      <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-black text-brand-dark">
        <dt>Total</dt>
        <dd>{formatMoney(subtotalCents + shippingCents)}</dd>
      </div>
    </dl>
  );
}
