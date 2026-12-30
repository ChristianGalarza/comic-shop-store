import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/libs/api";
import { getProduct } from "@/libs/catalog";
import { formatReleaseDate, isPast } from "@/libs/dates";
import VariantPicker from "../../components/catalog/VariantPicker.component";
import PageShell from "../../components/ui/PageShell.component";

const loadProduct = cache(async (slug: string) => {
  try {
    return await getProduct(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({
  params,
}: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const product = await loadProduct((await params).slug);
  return {
    title: product.title,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/producto/[slug]">) {
  const product = await loadProduct((await params).slug);
  const facts = [
    { label: "Guion", value: product.writer?.name },
    { label: "Dibujo", value: product.drawer?.name },
    {
      label: product.isPreorder ? "Fecha estimada" : "Publicación",
      value: product.releaseDate && formatReleaseDate(product.releaseDate),
    },
  ].filter((fact) => fact.value);

  return (
    <PageShell>
      <nav aria-label="Ruta" className="mb-8 text-xs text-slate-500">
        <Link href="/catalogo" className="underline hover:text-brand-primary">
          Catálogo
        </Link>
        {product.publisher && (
          <>
            {" / "}
            <Link
              href={`/catalogo?publisher=${encodeURIComponent(product.publisher.slug)}`}
              className="underline hover:text-brand-primary"
            >
              {product.publisher.name}
            </Link>
          </>
        )}
      </nav>
      <VariantPicker
        product={product}
        cutoffPassed={
          product.preorderClosesAt !== null && isPast(product.preorderClosesAt)
        }
      >
        {product.description && (
          <p className="whitespace-pre-line leading-relaxed text-slate-600">
            {product.description}
          </p>
        )}
        {facts.length > 0 && (
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  {label}
                </dt>
                <dd className="text-sm font-bold text-brand-dark">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </VariantPicker>
    </PageShell>
  );
}
