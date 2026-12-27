import { Award } from "lucide-react";
import { getFeatured } from "@/libs/catalog";
import type { Product } from "@/types/Product.model";
import SectionError from "../ui/SectionError.component";
import ProductCard from "./ProductCard.component";

export default async function MonthlySelection() {
  let products: Product[] | null = null;
  try {
    products = (await getFeatured()).items;
  } catch (error) {
    console.error("Destacados:", error);
  }

  if (products?.length === 0) return null;

  return (
    <section id="coleccion" className="py-32 px-6 md:px-12 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-xl text-left mb-16">
          <div className="flex items-center gap-2 text-amber-700 text-[11px] font-black uppercase tracking-[0.3em] mb-4">
            <Award size={16} /> SELECCIÓN DE LA CASA
          </div>
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter mb-6 text-brand-dark leading-[0.9]">
            Esenciales <br />{" "}
            <span className="text-slate-300 italic">del Momento</span>
          </h2>
          <p className="text-slate-500 font-light text-lg leading-relaxed">
            Los títulos que recomendamos para empezar o completar tu colección.
          </p>
        </div>

        {products ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <SectionError />
        )}
      </div>
    </section>
  );
}
