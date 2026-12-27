import type { CartVariant, Page, Product, Publisher } from "@/types/Product.model";
import { api } from "./api";

export interface CatalogFilters {
  q?: string;
  publisher?: string;
  type?: "COMIC" | "MERCH";
  condition?: "NEW" | "USED";
  preorder?: "true" | "false";
}

export const PAGE_SIZE = 24;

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
