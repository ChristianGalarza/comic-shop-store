import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { toMessage } from "@/libs/api";
import { getSeries, parsePage, seriesHref } from "@/libs/catalog";
import SeriesGrid from "../components/series/SeriesGrid.component";
import Notice from "../components/ui/Notice.component";
import PageShell from "../components/ui/PageShell.component";
import Pagination from "../components/ui/Pagination.component";
import {
  field,
  fieldLabel,
  primaryButton,
  textButton,
} from "../components/ui/styles";

export const metadata: Metadata = { title: "Series" };

export default async function SeriesPage({
  searchParams,
}: PageProps<"/series">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const page = parsePage(params.page);
  const [series] = await Promise.allSettled([getSeries(q, page)]);

  return (
    <PageShell
      title="Series"
      intro="Sigue una serie y recibe cada número nuevo. Pagas cada uno antes de su fecha límite y cancelas cuando quieras."
    >
      <Form
        key={q}
        action="/series"
        role="search"
        className="mb-12 flex flex-wrap items-end gap-4"
      >
        <div className="w-full sm:max-w-md sm:flex-1">
          <label htmlFor="buscar-serie" className={fieldLabel}>
            Buscar una serie
          </label>
          <input
            id="buscar-serie"
            name="q"
            type="search"
            maxLength={100}
            placeholder="Nombre de la serie"
            defaultValue={q}
            className={field}
          />
        </div>
        <button type="submit" className={primaryButton}>
          Buscar
        </button>
        {q && (
          <Link href="/series" className={textButton}>
            Ver todas
          </Link>
        )}
      </Form>
      {series.status === "rejected" ? (
        <Notice tone="error">
          {toMessage(series.reason)}{" "}
          <a href={seriesHref(q, page)} className="font-bold underline">
            Reintentar
          </a>
        </Notice>
      ) : (
        <Results q={q} page={page} data={series.value} />
      )}
    </PageShell>
  );
}

function Results({
  q,
  page,
  data: { items, total, pageSize },
}: {
  q: string;
  page: number;
  data: Awaited<ReturnType<typeof getSeries>>;
}) {
  if (items.length === 0) {
    return (
      <div className="py-20 text-center text-slate-500">
        {total > 0 ? (
          <>
            <p className="mb-6">Esta página no existe.</p>
            <Link href={seriesHref(q)} className={textButton}>
              Ir a la primera página
            </Link>
          </>
        ) : (
          <p>
            {q
              ? `No encontramos series con “${q}”.`
              : "Todavía no hay series para seguir. Vuelve pronto."}
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <p role="status" className="mb-8 text-sm text-slate-500">
        {total} {total === 1 ? "serie" : "series"}
      </p>
      <SeriesGrid items={items} returnTo={seriesHref(q, page)} />
      <Pagination
        label="Páginas de series"
        page={page}
        lastPage={Math.ceil(total / pageSize)}
        hrefFor={(target) => seriesHref(q, target)}
      />
    </>
  );
}
