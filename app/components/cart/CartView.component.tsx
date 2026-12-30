"use client";

import Link from "next/link";
import { useCartLines, type CartLine } from "@/hooks/useCartLines";
import { maxQuantity } from "@/libs/cart";
import { soldOutLabel } from "@/libs/catalog";
import { formatMoney } from "@/libs/money";
import {
  removeFromCart,
  setCartQuantity,
} from "../providers/CartProvider.component";
import Notice from "../ui/Notice.component";
import ProductImage from "../ui/ProductImage.component";
import QuantityStepper from "../ui/QuantityStepper.component";
import { card, primaryButton, textButton } from "../ui/styles";
import CartStatus from "./CartStatus.component";
import CartSummary from "./CartSummary.component";

export default function CartView() {
  const cart = useCartLines();
  const blocked = cart.isMixed || cart.hasUnavailable;

  return (
    <div className="space-y-6">
      {cart.notices.map((notice, index) => (
        <Notice key={index} tone="info">
          {notice}
        </Notice>
      ))}

      {cart.status !== "ready" ? (
        <CartStatus
          status={cart.status}
          error={cart.error}
          onRetry={cart.reload}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[2fr_1fr]">
          <ul className="space-y-4">
            {cart.lines.map((line) => (
              <Line key={line.variant.id} line={line} />
            ))}
          </ul>

          <aside className={`${card} space-y-6`} aria-label="Resumen">
            <CartSummary subtotalCents={cart.subtotalCents} />
            <p className="text-xs text-slate-500">
              Si prefieres recoger en la tienda, no pagas envío: lo eliges en el
              siguiente paso.
            </p>
            {cart.isMixed && (
              <Notice tone="warning">
                Tu carrito mezcla preventas con artículos disponibles, y se
                pagan en pedidos separados. Deja solo un tipo, paga y después
                haz otro pedido con el resto.
              </Notice>
            )}
            {cart.hasUnavailable && (
              <Notice tone="warning">
                Quita los artículos que ya no están disponibles para continuar.
              </Notice>
            )}
            {blocked ? (
              <button type="button" disabled className={`${primaryButton} w-full`}>
                Continuar
              </button>
            ) : (
              <Link href="/checkout" className={`${primaryButton} w-full`}>
                Continuar
              </Link>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function Line({ line: { variant, quantity } }: { line: CartLine }) {
  const { product } = variant;

  return (
    <li className={`${card} flex gap-5`}>
      <div className="relative h-32 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
        <ProductImage
          src={variant.imageUrls[0]}
          alt={product.title}
          sizes="5rem"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="font-black tracking-tight text-brand-dark">
            <Link
              href={`/producto/${product.slug}`}
              className="hover:text-brand-primary"
            >
              {product.title}
            </Link>
          </h2>
          <p className="font-black text-brand-primary">
            {formatMoney(variant.priceCents * quantity)}
          </p>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {variant.name}
          {variant.condition === "USED" &&
            ` · Usado${variant.grade ? ` (${variant.grade})` : ""}`}
          {product.isPreorder && " · Preventa"}
          {" · "}
          {formatMoney(variant.priceCents)} c/u
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          {variant.available === 0 ? (
            <span className="text-sm font-bold text-red-700">
              {soldOutLabel(product)}
            </span>
          ) : (
            <QuantityStepper
              label={`Cantidad de ${product.title}`}
              value={quantity}
              max={maxQuantity(variant.available)}
              onChange={(next) => setCartQuantity(variant.id, next)}
            />
          )}
          <button
            type="button"
            aria-label={`Quitar ${product.title} del carrito`}
            onClick={() => removeFromCart(variant.id)}
            className={textButton}
          >
            Quitar
          </button>
        </div>
      </div>
    </li>
  );
}
