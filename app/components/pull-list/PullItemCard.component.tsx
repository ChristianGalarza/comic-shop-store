"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { MAX_PER_ITEM } from "@/libs/cart";
import { formatCutoff, formatReleaseDate } from "@/libs/dates";
import { formatMoney } from "@/libs/money";
import type { PullItem, PullItemChange } from "@/types/PullList.model";
import Notice from "../ui/Notice.component";
import ProductImage from "../ui/ProductImage.component";
import QuantityStepper from "../ui/QuantityStepper.component";
import { card, textButton } from "../ui/styles";

export default function PullItemCard({
  item,
  saving,
  error,
  onChange,
  payment,
}: {
  item: PullItem;
  saving: boolean;
  error: string | null;
  onChange: (change: PullItemChange) => void;
  /** Solo en «Por pagar»: si entra en este pago. */
  payment?: { checked: boolean; onToggle: () => void };
}) {
  const { product, variant, status } = item;

  return (
    <li className={`${card} space-y-5`} aria-busy={saving}>
      <div className="flex gap-5">
        <div className="relative h-32 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <ProductImage
            src={variant.imageUrl}
            alt={`Portada de ${product.title}`}
            sizes="5rem"
          />
        </div>
        <div className="min-w-0 flex-1 break-words text-sm">
          <h3 className="text-base font-black leading-tight tracking-tight">
            <Link
              href={`/producto/${product.slug}`}
              className="hover:text-brand-primary"
            >
              {product.title}
            </Link>
          </h3>
          <p className="mt-1 text-slate-500">
            {variant.name}
            {item.quantity > 1 && ` · ${item.quantity} copias`}
          </p>
          <p className="mt-2 font-black text-brand-primary">
            {formatMoney(item.unitPriceCents * item.quantity)}
          </p>
          <div className="mt-2 text-slate-600">
            {product.arrived ? (
              <p className="font-bold text-emerald-700">Ya llegó a la tienda</p>
            ) : (
              item.releaseDate && (
                <p>Sale el {formatReleaseDate(item.releaseDate)}</p>
              )
            )}
            <Cutoff item={item} />
          </div>
        </div>
      </div>

      {item.editable && status !== "SKIPPED" && (
        <>
          <CoverPicker item={item} onChange={onChange} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <QuantityStepper
              label={`Cantidad de ${product.title}`}
              value={item.quantity}
              max={MAX_PER_ITEM}
              onChange={(quantity) => onChange({ quantity })}
            />
            <button
              type="button"
              aria-label={`Omitir ${product.title}`}
              onClick={() => onChange({ skipped: true })}
              className={textButton}
            >
              Omitir este número
            </button>
          </div>
        </>
      )}
      {item.editable && status === "SKIPPED" && (
        <button
          type="button"
          aria-label={`Restaurar ${product.title}`}
          onClick={() => onChange({ skipped: false })}
          className={textButton}
        >
          Restaurar: sí lo quiero
        </button>
      )}
      {(status === "PAYING" || status === "PAID") && item.orderId && (
        <Link
          href={`/mis-pedidos/${item.orderId}`}
          className={`${textButton} inline-block`}
        >
          Ver pedido #{item.orderId}
        </Link>
      )}
      {payment && (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-900">
          <input
            type="checkbox"
            checked={payment.checked}
            onChange={payment.onToggle}
            className="size-5 accent-brand-primary"
          />
          <span>
            Incluir en este pago
            <span className="sr-only">: {product.title}</span>
          </span>
        </label>
      )}
      {saving && (
        <p role="status" className="text-xs text-slate-500">
          Guardando…
        </p>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </li>
  );
}

function Cutoff({ item: { status, editable, closesAt } }: { item: PullItem }) {
  const cutoff = formatCutoff(closesAt);
  if (status === "TO_PAY") {
    return (
      <p className="font-bold text-amber-800">Fecha límite para pagar: {cutoff}</p>
    );
  }
  if (status === "PAYING" || status === "PAID") return null;
  return (
    <p>
      {editable ? `Puedes cambiarlo hasta el ${cutoff}` : `Cerró el ${cutoff}`}
    </p>
  );
}

function CoverPicker({
  item: { covers, variant, product },
  onChange,
}: {
  item: PullItem;
  onChange: (change: PullItemChange) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);

  if (covers.length < 2) return null;

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${open ? "Ocultar portadas" : "Cambiar portada"} de ${product.title}`}
        onClick={() => setOpen(!open)}
        className={textButton}
      >
        {open
          ? "Ocultar portadas"
          : `Cambiar portada (${covers.length} opciones)`}
      </button>
      <div
        id={id}
        hidden={!open}
        role="group"
        aria-label={`Portadas de ${product.title}`}
      >
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {covers.map((cover) => {
            const selected = cover.id === variant.id;
            return (
              <button
                key={cover.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  if (!selected) onChange({ variantId: cover.id });
                }}
                className={`cursor-pointer rounded-2xl border-2 p-2 text-left text-xs transition-colors ${
                  selected
                    ? "border-brand-primary"
                    : "border-slate-100 hover:border-indigo-200"
                }`}
              >
                <span className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-slate-100">
                  <ProductImage
                    src={cover.imageUrl}
                    alt=""
                    sizes="(min-width: 640px) 10rem, 40vw"
                  />
                </span>
                <span className="mt-2 block break-words font-bold">
                  {cover.name}
                </span>
                <span className="block text-slate-600">
                  {formatMoney(cover.unitPriceCents)}
                </span>
                {selected && (
                  <span className="block font-bold text-brand-primary">
                    Elegida
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
