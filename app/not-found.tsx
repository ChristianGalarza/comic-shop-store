import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <section className="flex min-h-screen items-center bg-brand-dark px-6 pt-20 text-white md:px-12">
      <div className="mx-auto max-w-xl text-center">
        <p className="mb-4 text-[11px] font-black uppercase tracking-[0.4em] text-indigo-300">
          Error 404
        </p>
        <h1 className="mb-6 text-4xl font-black tracking-tighter md:text-5xl">
          No encontramos esta página
        </h1>
        <p className="mb-10 font-light text-slate-300">
          Puede que el producto ya no esté a la venta o que el enlace esté mal
          escrito.
        </p>
        <Link
          href="/catalogo"
          className="inline-block rounded-2xl bg-brand-primary px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-colors hover:bg-brand-accent"
        >
          Ver catálogo
        </Link>
      </div>
    </section>
  );
}
