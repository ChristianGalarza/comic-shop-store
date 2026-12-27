import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { getNewArrivals } from "@/libs/catalog";
import type { Product } from "@/types/Product.model";
import SectionError from "../ui/SectionError.component";
import ProductCard from "./ProductCard.component";

export default async function NewArrivals() {
  let products: Product[] | null = null;
  try {
    products = await getNewArrivals();
  } catch (error) {
    console.error("Novedades:", error);
  }

  return (
    <section id="novedades" className="py-32 px-6 md:px-12 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-indigo-600 text-[11px] font-black uppercase tracking-widest mb-3">
              <Star size={14} /> NOVEDADES
            </div>
            <h2 className="text-5xl font-black tracking-tighter mb-4 text-slate-900">
              Recién Llegados
            </h2>
            <p className="text-slate-500 font-light">
              Lo último que llegó a la tienda, listo para enviarse.
            </p>
          </div>
          <Link
            href="/catalogo"
            className="group flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-widest hover:text-slate-900 transition-colors"
          >
            Catálogo Completo{" "}
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        {!products ? (
          <SectionError />
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-10">
            No hay lanzamientos recientes por ahora.
          </p>
        )}
      </div>
    </section>
  );
}
