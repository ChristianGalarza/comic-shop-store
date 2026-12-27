"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import type { Variant } from "@/types/Product.model";
import { addToCart } from "../providers/CartProvider.component";

const style =
  "relative z-10 shrink-0 rounded-full bg-white p-3 text-brand-dark shadow-lg ring-1 ring-slate-100 transition-colors hover:bg-brand-primary hover:text-white";

/** Con una sola variante disponible la añade; si no, hay que elegir en la ficha. */
export default function QuickAdd({
  href,
  title,
  variant,
}: {
  href: string;
  title: string;
  variant: Variant | null;
}) {
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(
    null,
  );

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  if (!variant) {
    return (
      <Link href={href} className={style} aria-label={`Ver opciones de ${title}`}>
        <Plus size={20} aria-hidden />
      </Link>
    );
  }

  return (
    <div className="relative flex items-center">
      <span role="status">
        {message && (
          <span className="absolute bottom-full right-0 z-10 mb-2 w-max max-w-48 rounded-xl bg-brand-dark px-3 py-2 text-xs text-white">
            {message.text}
          </span>
        )}
      </span>
      <button
        type="button"
        className={style}
        aria-label={`Añadir ${title} al carrito`}
        onClick={() =>
          setMessage(
            addToCart(variant, 1) > 0
              ? { text: "Añadido al carrito", ok: true }
              : { text: "Ya tienes el máximo disponible", ok: false },
          )
        }
      >
        {message?.ok ? (
          <Check size={20} aria-hidden />
        ) : (
          <Plus size={20} aria-hidden />
        )}
      </button>
    </div>
  );
}
