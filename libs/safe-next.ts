const BASE = "http://store.invalid";

/**
 * Devuelve la ruta interna a la que volver tras iniciar sesión, o null si el
 * valor pudiera sacar al usuario del sitio. Se valida también el resultado
 * porque el parser de URL elimina tabuladores y resuelve "/.//otro.com".
 */
export function safeNext(value: unknown): string | null {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value)) return null;
  if (!URL.canParse(value, BASE)) return null;
  const url = new URL(value, BASE);
  if (url.origin !== BASE || url.pathname.startsWith("//")) return null;
  return url.pathname + url.search + url.hash;
}
