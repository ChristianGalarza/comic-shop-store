import Link from "next/link";
import { soldOutLabel } from "@/libs/catalog";
import { formatMoney } from "@/libs/money";
import type { Product } from "@/types/Product.model";
import ProductImage from "../ui/ProductImage.component";
import QuickAdd from "./QuickAdd.component";

export default function ProductCard({ product }: { product: Product }) {
  const { variants } = product;
  const href = `/producto/${product.slug}`;
  const available = variants.filter((variant) => variant.available > 0);
  const prices = variants.map((variant) => variant.priceCents);
  const lowest = Math.min(...prices);
  const cover = variants.find((variant) => variant.imageUrls.length > 0);
  const category =
    product.publisher?.name ??
    (product.type === "MERCH" ? "Mercancía" : "Cómic");
  const badge =
    available.length === 0
      ? soldOutLabel(product)
      : product.isPreorder
        ? "Preventa"
        : variants.every((variant) => variant.condition === "USED")
          ? "Usado"
          : null;

  return (
    <article className="group relative">
      {/* El título es el enlace accesible; su ::after cubre la tarjeta entera */}
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-slate-100 shadow-sm transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-2">
        <ProductImage
          src={cover?.imageUrls[0]}
          alt={product.title}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-2">
          <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-brand-dark">
            {category}
          </span>
          {badge && (
            <span className="bg-brand-dark/90 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-white">
              {badge}
            </span>
          )}
        </div>
      </div>
      <div className="mt-6 space-y-1">
        <h3 className="font-black text-lg leading-tight text-brand-dark uppercase tracking-tight group-hover:text-brand-primary transition-colors">
          <Link href={href} className="after:absolute after:inset-0">
            {product.title}
          </Link>
        </h3>
        {product.writer && (
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">
            {product.writer.name}
          </p>
        )}
        <div className="flex items-center justify-between gap-4 pt-2">
          <p className="text-brand-primary font-black text-xl">
            {prices.some((price) => price !== lowest) && (
              <span className="text-xs font-bold text-slate-500">Desde </span>
            )}
            {formatMoney(lowest)}
          </p>
          <QuickAdd
            href={href}
            title={product.title}
            variant={available.length === 1 ? available[0] : null}
          />
        </div>
      </div>
    </article>
  );
}
