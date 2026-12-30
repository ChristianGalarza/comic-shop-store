"use client";

import type { useDeliveryChoice } from "@/hooks/useDeliveryChoice";
import { SHIPPING_CENTS, formatMoney } from "@/libs/money";
import AddressForm from "../account/AddressForm.component";
import AddressText from "../account/AddressText.component";
import Notice from "../ui/Notice.component";
import { card, textButton } from "../ui/styles";

const option =
  "flex cursor-pointer gap-4 rounded-2xl border-2 border-slate-100 bg-white p-5 transition-colors hover:border-indigo-200 has-checked:border-brand-primary has-focus-visible:ring-2 has-focus-visible:ring-brand-primary/40";

const METHODS = [
  {
    value: "SHIPPING",
    label: "Envío a domicilio",
    detail: `${formatMoney(SHIPPING_CENTS)} por pedido`,
  },
  { value: "PICKUP", label: "Recoger en tienda", detail: "Gratis" },
] as const;

export default function DeliveryPicker({
  choice,
}: {
  choice: ReturnType<typeof useDeliveryChoice>;
}) {
  const { addresses, error, showForm } = choice;

  return (
    <section aria-labelledby="entrega" className="space-y-6">
      <h2 id="entrega" className="text-2xl font-black tracking-tight">
        ¿Cómo lo quieres recibir?
      </h2>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Método de entrega</legend>
        {METHODS.map(({ value, label, detail }) => (
          <label key={value} className={option}>
            <input
              type="radio"
              name="entrega"
              checked={choice.method === value}
              onChange={() => choice.setMethod(value)}
              className="mt-1 accent-brand-primary"
            />
            <span className="text-sm">
              <span className="block font-bold text-brand-dark">{label}</span>
              <span className="text-slate-500">{detail}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {choice.method === "SHIPPING" && (
        <>
          <h3 className="font-black">Dirección de envío</h3>
          {error && (
            <Notice tone="error">
              {error}{" "}
              <button
                type="button"
                onClick={choice.reload}
                className="cursor-pointer font-bold underline"
              >
                Reintentar
              </button>
            </Notice>
          )}
          {!addresses && !error && (
            <p role="status" className="text-slate-500">
              Cargando tus direcciones…
            </p>
          )}
          {addresses && addresses.length > 0 && (
            <fieldset className="space-y-3">
              <legend className="sr-only">Elige una dirección</legend>
              {addresses.map((address) => (
                <label key={address.id} className={option}>
                  <input
                    type="radio"
                    name="direccion"
                    checked={address.id === choice.selected?.id}
                    onChange={() => choice.select(address.id)}
                    className="mt-1 accent-brand-primary"
                  />
                  <AddressText address={address} />
                </label>
              ))}
            </fieldset>
          )}
          {showForm ? (
            <div className={card}>
              <h4 className="mb-6 font-black">Nueva dirección</h4>
              <AddressForm
                submitLabel="Guardar dirección"
                onSubmit={choice.addAddress}
                onCancel={
                  addresses?.length ? () => choice.setAdding(false) : undefined
                }
              />
            </div>
          ) : (
            addresses && (
              <button
                type="button"
                onClick={() => choice.setAdding(true)}
                className={textButton}
              >
                Usar otra dirección
              </button>
            )
          )}
        </>
      )}
    </section>
  );
}
