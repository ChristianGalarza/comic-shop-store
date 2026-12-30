import Link from "next/link";
import { Bell } from "lucide-react";
import { getUpcoming } from "@/libs/catalog";
import { formatReleaseDate } from "@/libs/dates";
import type { Product } from "@/types/Product.model";
import ProductImage from "../ui/ProductImage.component";
import SectionError from "../ui/SectionError.component";

export default async function UpcomingReleases() {
  let products: Product[] | null = null;
  try {
    products = await getUpcoming();
  } catch (error) {
    console.error("Próximos lanzamientos:", error);
  }

  if (products?.length === 0) return null;

  return (
    <section className="py-24 px-6 md:px-12 bg-background">
      {/* Contenedor principal oscuro con bordes redondeados */}
      <div className="max-w-7xl mx-auto bg-brand-dark rounded-[3rem] md:rounded-[4rem] text-white overflow-hidden relative px-6 py-16 md:p-20 shadow-2xl">
        {/* Efecto de luz difuminada en el fondo */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-accent/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center mb-20">
            <span className="text-indigo-400 text-[11px] font-black uppercase tracking-[0.4em]">
              PRÓXIMOS LANZAMIENTOS
            </span>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter mt-4 text-white">
              Próximos por Llegar
            </h2>
            <p className="text-slate-400 mt-6 font-light max-w-xl mx-auto text-lg">
              Aparta hoy los estrenos que vienen: pagas la preventa ahora y te
              la entregamos cuando llegue a la tienda.
            </p>
          </div>

          {products ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((product) => (
                <UpcomingCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <SectionError dark />
          )}
        </div>
      </div>
    </section>
  );
}

function UpcomingCard({ product }: { product: Product }) {
  const href = `/producto/${product.slug}`;
  const cover = product.variants.find(
    (variant) => variant.imageUrls.length > 0,
  );
  const soldOut = product.variants.every((variant) => variant.available === 0);

  return (
    <article className="group bg-white/5 backdrop-blur-md border border-white/10 p-5 md:p-6 rounded-[2rem] hover:bg-white/10 transition-all duration-500 flex flex-col">
      <div className="aspect-[4/5] rounded-2xl overflow-hidden mb-6 shadow-2xl relative bg-brand-dark">
        <ProductImage
          src={cover?.imageUrls[0]}
          alt={product.title}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
        />
        <div className="absolute bottom-4 left-4 right-4 bg-brand-dark/80 backdrop-blur-md p-3 rounded-xl border border-white/10 flex justify-between items-center gap-2">
          <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">
            {product.releaseDate && formatReleaseDate(product.releaseDate)}
          </span>
          <Link
            href={href}
            className="text-white hover:text-indigo-300 transition-colors"
            aria-label={`Ver la preventa de ${product.title}`}
          >
            <Bell size={16} aria-hidden />
          </Link>
        </div>
      </div>

      {product.publisher && (
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-brand-accent" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {product.publisher.name}
          </span>
        </div>
      )}

      <h3 className="font-bold text-lg mb-6 line-clamp-2 text-white flex-grow">
        {product.title}
      </h3>

      <Link
        href={href}
        className="block w-full py-4 rounded-xl border border-white/20 text-center text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-brand-dark transition-all mt-auto active:scale-95"
      >
        {!soldOut
          ? "RESERVAR AHORA"
          : product.preorderClosesAt
            ? "PREVENTA CERRADA"
            : "PREVENTA AGOTADA"}
      </Link>
    </article>
  );
}
