"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-screen items-center bg-brand-dark px-6 pt-20 text-white md:px-12">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="mb-6 text-4xl font-black tracking-tighter md:text-5xl">
          No pudimos cargar la página
        </h1>
        <p className="mb-10 font-light text-slate-300">
          La tienda no respondió como esperábamos. Inténtalo de nuevo en unos
          segundos.
        </p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-2xl bg-brand-primary px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-colors hover:bg-brand-accent"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="rounded-2xl border-2 border-white/20 px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-colors hover:bg-white hover:text-brand-dark"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
