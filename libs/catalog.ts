import type { CartVariant, Page, Product, Publisher } from "@/types/Product.model";
import type { SeriesSummary } from "@/types/Series.model";
import { api } from "./api";

export interface CatalogFilters {
  q?: string;
  publisher?: string;
  type?: "COMIC" | "MERCH";
  condition?: "NEW" | "USED";
  preorder?: "true" | "false";
}

export const PAGE_SIZE = 24;

/** Número de página de la URL; 1 si falta o no es válido. */
export function parsePage(value: unknown): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function catalogQuery(filters: CatalogFilters, page = 1): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  return params.toString();
}

export function catalogHref(filters: CatalogFilters, page = 1): string {
  const query = catalogQuery(filters, page);
  return query ? `/catalogo?${query}` : "/catalogo";
}

/** Por qué no se puede comprar algo sin piezas disponibles. */
export function soldOutLabel({
  isPreorder,
  preorderClosesAt,
}: Pick<Product, "isPreorder" | "preorderClosesAt">): string {
  return isPreorder && preorderClosesAt ? "Preventa cerrada" : "Agotado";
}

export function getProducts(filters: CatalogFilters, page: number) {
  const params = new URLSearchParams(catalogQuery(filters, page));
  params.set("pageSize", String(PAGE_SIZE));
  return api<Page<Product>>(`/products?${params}`);
}

export function getFeatured() {
  return api<Page<Product>>("/products?featured=true&pageSize=4");
}

export function getNewArrivals() {
  return api<Product[]>("/products/new-arrivals");
}

export function getUpcoming() {
  return api<Product[]>("/products/upcoming");
}

export function getProduct(slug: string) {
  return api<Product>(`/products/${encodeURIComponent(slug)}`);
}

export function getCartVariants(ids: string) {
  return api<CartVariant[]>(`/products/variants?ids=${ids}`);
}

export function getPublishers() {
  return api<Publisher[]>("/publishers");
}

function seriesQuery(q: string, page: number): URLSearchParams {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  return params;
}

export function seriesHref(q: string, page = 1): string {
  const query = seriesQuery(q, page).toString();
  return query ? `/series?${query}` : "/series";
}

export function getSeries(q: string, page: number) {
  const params = seriesQuery(q, page);
  params.set("pageSize", String(PAGE_SIZE));
  return api<Page<SeriesSummary>>(`/series?${params}`);
}
