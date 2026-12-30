"use client";

import { useState } from "react";
import Link from "next/link";
import { maxQuantity } from "@/libs/cart";
import { soldOutLabel } from "@/libs/catalog";
import { formatCutoff, formatReleaseDate } from "@/libs/dates";
import { formatMoney } from "@/libs/money";
import type { Product, Variant } from "@/types/Product.model";
import { addToCart, useCart } from "../providers/CartProvider.component";
import FollowSeries from "../series/FollowSeries.component";
import Notice from "../ui/Notice.component";
import ProductImage from "../ui/ProductImage.component";
import QuantityStepper from "../ui/QuantityStepper.component";
import { primaryButton } from "../ui/styles";

/**
 * `children` es la parte de la ficha que no depende de la variante elegida.
 * `cutoffPassed` lo decide el servidor: comparar aquí con el reloj del cliente
 * podría romper la hidratación.
 */
export default function VariantPicker({
  product,
  cutoffPassed,
  children,
}: {
  product: Product;
  cutoffPassed: boolean;
  children: React.ReactNode;
}) {
  const { variants, isPreorder, series } = product;
  const [variantId, setVariantId] = useState(
    () => (variants.find((variant) => variant.available > 0) ?? variants[0]).id,
  );
  const variant =
    variants.find((candidate) => candidate.id === variantId) ?? variants[0];
  // Antes de la fecha límite solo falta esta portada: la preventa sigue abierta.
  const unavailable =
    product.preorderClosesAt && !cutoffPassed
      ? "Agotado"
      : soldOutLabel(product);

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
      <Gallery key={variant.id} variant={variant} title={product.title} />

      <div className="space-y-8">
        <div>
          {isPreorder && (
            <span className="mb-4 inline-block rounded-full bg-brand-primary px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white">
              Preventa
            </span>
          )}
          <h1 className="text-4xl font-black tracking-tighter text-brand-dark md:text-5xl">
            {product.title}
          </h1>
          <p className="mt-4 text-3xl font-black text-brand-primary">
            {formatMoney(variant.priceCents)}
          </p>
        </div>

        <fieldset>
          <legend className="mb-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
            Versión
          </legend>
          <div className="space-y-3">
            {variants.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-slate-100 bg-white px-5 py-4 text-sm transition-colors hover:border-indigo-200 has-checked:border-brand-primary has-focus-visible:ring-2 has-focus-visible:ring-brand-primary/40"
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="variante"
                    checked={option.id === variant.id}
                    onChange={() => setVariantId(option.id)}
                    className="accent-brand-primary"
                  />
                  <span>
                    <span className="font-bold text-brand-dark">
                      {option.name}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {conditionLabel(option)}
                    </span>
                  </span>
                </span>
                <span className="text-right">
                  <span className="font-bold">
                    {formatMoney(option.priceCents)}
                  </span>
                  {option.available === 0 && (
                    <span className="block text-xs font-bold text-red-700">
                      {unavailable}
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {(variant.conditionNotes || variant.coverArtist) && (
          <div className="space-y-2 text-sm text-slate-600">
            {variant.coverArtist && (
              <p>
                <strong>Portada de:</strong> {variant.coverArtist.name}
              </p>
            )}
            {variant.conditionNotes && (
              <p>
                <strong>Detalles del estado:</strong> {variant.conditionNotes}
              </p>
            )}
          </div>
        )}

        {isPreorder && (
          <PreorderNotice
            product={product}
            variant={variant}
            cutoffPassed={cutoffPassed}
          />
        )}

        <Purchase
          key={variant.id}
          variant={variant}
          product={product}
          unavailable={unavailable}
        />
        {series && (
          <FollowSeries series={series} returnTo={`/producto/${product.slug}`} />
        )}
        {children}
      </div>
    </div>
  );
}

function PreorderNotice({
  product: { releaseDate, preorderClosesAt },
  variant,
  cutoffPassed,
}: {
  product: Product;
  variant: Variant;
  cutoffPassed: boolean;
}) {
  const soldOut = preorderClosesAt !== null && variant.available === 0;

  return (
    <Notice tone="info">
      {preorderClosesAt && !cutoffPassed && !soldOut && (
        <p className="mb-1 font-bold">
          Fecha límite para reservar: {formatCutoff(preorderClosesAt)}
        </p>
      )}
      {releaseDate && (
        <>
          Fecha estimada de lanzamiento:{" "}
          <strong>{formatReleaseDate(releaseDate)}</strong>.{" "}
        </>
      )}
      {!soldOut
        ? "Pagas ahora y te lo entregamos cuando llegue a la tienda."
        : cutoffPassed
          ? "La preventa ya cerró y no quedan copias."
          : "Esta portada no se puede reservar; elige otra."}
    </Notice>
  );
}

function conditionLabel({ condition, grade }: Variant): string {
  if (condition === "NEW") return "Nuevo";
  return grade ? `Usado · Grado ${grade}` : "Usado";
}

function Gallery({ variant, title }: { variant: Variant; title: string }) {
  const [selected, setSelected] = useState(0);
  const { imageUrls } = variant;

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="relative aspect-[2/3] overflow-hidden rounded-3xl bg-slate-100 shadow-xl">
        <ProductImage
          src={imageUrls[selected]}
          alt={`${title}, ${variant.name}`}
          sizes="(min-width: 1024px) 32rem, 100vw"
          eager
        />
      </div>
      {imageUrls.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {imageUrls.map((url, index) => (
            <button
              key={url}
              type="button"
              aria-label={`Ver imagen ${index + 1} de ${imageUrls.length}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={`relative h-24 w-16 cursor-pointer overflow-hidden rounded-xl border-2 ${
                index === selected ? "border-brand-primary" : "border-transparent"
              }`}
            >
              <ProductImage src={url} alt="" sizes="4rem" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Purchase({
  variant,
  product,
  unavailable,
}: {
  variant: Variant;
  product: Product;
  /** Texto del botón cuando no hay piezas. */
  unavailable: string;
}) {
  const { items } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(0);

  const inCart =
    items.find((item) => item.variantId === variant.id)?.quantity ?? 0;
  const remaining = Math.max(maxQuantity(variant.available) - inCart, 0);
  const soldOut = variant.available === 0;
  const chosen = Math.min(quantity, Math.max(remaining, 1));

  return (
    <div className="space-y-4">
      {!soldOut && variant.available <= 3 && (
        <p className="text-sm font-bold text-amber-700">
          {variant.available === 1
            ? "Queda 1 pieza"
            : `Quedan ${variant.available} piezas`}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        {!soldOut && (
          <QuantityStepper
            label="Cantidad"
            value={chosen}
            max={remaining}
            onChange={setQuantity}
          />
        )}
        <button
          type="button"
          disabled={remaining === 0}
          className={primaryButton}
          onClick={() => {
            setAdded(addToCart(variant, chosen));
            setQuantity(1);
          }}
        >
          {soldOut
            ? unavailable
            : product.isPreorder
              ? "Reservar"
              : "Añadir al carrito"}
        </button>
      </div>
      {added > 0 && (
        <Notice tone="success">
          {added === 1 ? "Añadimos 1 pieza" : `Añadimos ${added} piezas`} a tu
          carrito.{" "}
          <Link href="/carrito" className="font-bold underline">
            Ver carrito
          </Link>
        </Notice>
      )}
      {!soldOut && remaining === 0 && added === 0 && (
        <Notice tone="info">
          Ya tienes en el carrito el máximo por pedido.{" "}
          <Link href="/carrito" className="font-bold underline">
            Ver carrito
          </Link>
        </Notice>
      )}
    </div>
  );
}
