import type { Metadata } from "next";
import Link from "next/link";
import {
  catalogHref,
  catalogQuery,
  getProducts,
  getPublishers,
  type CatalogFilters as Filters,
} from "@/libs/catalog";
import { toMessage } from "@/libs/api";
import CatalogFilters from "../components/catalog/CatalogFilters.component";
import ProductCard from "../components/shop/ProductCard.component";
import Notice from "../components/ui/Notice.component";
import PageShell from "../components/ui/PageShell.component";
import { secondaryButton, textButton } from "../components/ui/styles";

export const metadata: Metadata = { title: "Catálogo" };

type SearchParams = Awaited<PageProps<"/catalogo">["searchParams"]>;

function parseFilters(params: SearchParams): Filters {
  const read = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const oneOf = <T extends string>(key: string, allowed: readonly T[]) =>
    allowed.find((value) => value === read(key));

  return {
    q: read("q") || undefined,
    publisher: read("publisher") || undefined,
    type: oneOf("type", ["COMIC", "MERCH"]),
    condition: oneOf("condition", ["NEW", "USED"]),
    preorder: oneOf("preorder", ["true", "false"]),
  };
}

export default async function CatalogPage({
  searchParams,
}: PageProps<"/catalogo">) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const requestedPage = Number(params.page);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const [products, publishers] = await Promise.allSettled([
    getProducts(filters, page),
    getPublishers(),
  ]);

  return (
    <PageShell title="Catálogo">
      <CatalogFilters
        filters={filters}
        publishers={publishers.status === "fulfilled" ? publishers.value : []}
      />
      {products.status === "rejected" ? (
        <Notice tone="error">
          {toMessage(products.reason)}{" "}
          <a href={catalogHref(filters, page)} className="font-bold underline">
            Reintentar
          </a>
        </Notice>
      ) : (
        <Results filters={filters} page={page} data={products.value} />
      )}
    </PageShell>
  );
}

function Results({
  filters,
  page,
  data: { items, total, pageSize },
}: {
  filters: Filters;
  page: number;
  data: Awaited<ReturnType<typeof getProducts>>;
}) {
  if (items.length === 0) {
    const beyondLastPage = total > 0;
    return (
      <div className="py-20 text-center">
        <p className="mb-6 text-slate-500">
          {beyondLastPage
            ? "Esta página del catálogo no existe."
            : "No encontramos productos con esos filtros."}
        </p>
        {beyondLastPage ? (
          <Link href={catalogHref(filters)} className={textButton}>
            Ir a la primera página
          </Link>
        ) : (
          catalogQuery(filters) && (
            <Link href="/catalogo" className={textButton}>
              Quitar filtros
            </Link>
          )
        )}
      </div>
    );
  }

  const lastPage = Math.ceil(total / pageSize);

  return (
    <>
      <p role="status" className="mb-8 text-sm text-slate-500">
        {total} {total === 1 ? "producto" : "productos"}
      </p>
      <div className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {lastPage > 1 && (
        <nav
          aria-label="Páginas del catálogo"
          className="mt-20 flex flex-wrap items-center justify-center gap-6"
        >
          {page > 1 && (
            <Link href={catalogHref(filters, page - 1)} className={secondaryButton}>
              Anterior
            </Link>
          )}
          <span className="text-sm text-slate-500">
            Página {page} de {lastPage}
          </span>
          {page < lastPage && (
            <Link href={catalogHref(filters, page + 1)} className={secondaryButton}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
