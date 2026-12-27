"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  catalogHref,
  catalogQuery,
  type CatalogFilters as Filters,
} from "@/libs/catalog";
import type { Publisher } from "@/types/Product.model";
import { field, fieldLabel, primaryButton, textButton } from "../ui/styles";

const SELECTS = [
  {
    name: "type",
    label: "Tipo",
    options: [
      { value: "COMIC", label: "Cómics" },
      { value: "MERCH", label: "Mercancía" },
    ],
  },
  {
    name: "condition",
    label: "Estado",
    options: [
      { value: "NEW", label: "Nuevo" },
      { value: "USED", label: "Usado" },
    ],
  },
  {
    name: "preorder",
    label: "Disponibilidad",
    options: [
      { value: "true", label: "Preventa" },
      { value: "false", label: "Ya publicados" },
    ],
  },
] as const;

export default function CatalogFilters({
  filters,
  publishers,
}: {
  filters: Filters;
  publishers: Publisher[];
}) {
  const router = useRouter();
  const searchInput = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(filters);

  // El menú o el botón Atrás pueden cambiar los filtros sin desmontar el formulario.
  const query = catalogQuery(filters);
  const [syncedQuery, setSyncedQuery] = useState(query);
  if (query !== syncedQuery) {
    setSyncedQuery(query);
    setValues(filters);
  }

  useEffect(() => {
    if (window.location.hash === "#buscar") searchInput.current?.focus();
  }, []);

  // Si las editoriales no cargaron, el filtro activo sigue siendo visible.
  const publisherOptions = publishers.map(({ slug, name }) => ({
    value: slug,
    label: name,
  }));
  if (
    filters.publisher &&
    !publishers.some(({ slug }) => slug === filters.publisher)
  ) {
    publisherOptions.push({ value: filters.publisher, label: filters.publisher });
  }

  return (
    <form
      role="search"
      className="mb-12 grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-6"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(catalogHref({ ...values, q: values.q?.trim() }));
      }}
    >
      <div className="sm:col-span-2 lg:col-span-2">
        <label htmlFor="buscar" className={fieldLabel}>
          Buscar
        </label>
        <input
          ref={searchInput}
          id="buscar"
          type="search"
          maxLength={100}
          placeholder="Título del cómic o producto"
          value={values.q ?? ""}
          onChange={(event) => setValues({ ...values, q: event.target.value })}
          className={field}
        />
      </div>
      {[
        { name: "publisher", label: "Editorial", options: publisherOptions },
        ...SELECTS,
      ].map(({ name, label, options }) => (
        <div key={name}>
          <label htmlFor={`filtro-${name}`} className={fieldLabel}>
            {label}
          </label>
          <select
            id={`filtro-${name}`}
            value={values[name as keyof Filters] ?? ""}
            onChange={(event) =>
              setValues({ ...values, [name]: event.target.value })
            }
            className={field}
          >
            <option value="">Todos</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div className="flex items-center gap-6 sm:col-span-2 lg:col-span-6">
        <button type="submit" className={primaryButton}>
          Aplicar filtros
        </button>
        {query && (
          <Link href="/catalogo" className={textButton}>
            Quitar filtros
          </Link>
        )}
      </div>
    </form>
  );
}
