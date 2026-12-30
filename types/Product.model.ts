export type ProductType = "COMIC" | "MERCH";
export type Condition = "NEW" | "USED";

export interface Publisher {
  id: number;
  name: string;
  slug: string;
}

export interface PersonRef {
  id: number;
  name: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Variant {
  id: number;
  sku: string;
  name: string;
  condition: Condition;
  grade: string | null;
  conditionNotes: string | null;
  coverArtist: PersonRef | null;
  priceCents: number;
  available: number; // 0 = agotado
  imageUrls: string[]; // puede venir vacío
}

export interface Product {
  id: number;
  type: ProductType;
  title: string;
  slug: string;
  description: string;
  releaseDate: string | null;
  isPreorder: boolean; // true hasta que llega a la tienda, también tras el corte
  preorderClosesAt: string | null; // null en preventa = se vende por cupo
  issueNumber: string | null;
  series: { id: number; name: string } | null;
  featured: boolean;
  publisher: Publisher | null;
  writer: PersonRef | null;
  drawer: PersonRef | null;
  variants: Variant[]; // solo las activas, nunca vacío
}

export interface CartVariant extends Variant {
  product: Pick<
    Product,
    | "id"
    | "title"
    | "slug"
    | "type"
    | "isPreorder"
    | "preorderClosesAt"
    | "releaseDate"
  >;
}
