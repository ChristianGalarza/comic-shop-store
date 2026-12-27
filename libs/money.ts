const formatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

/** Tarifa fija de envío que aplica la API a cada pedido. */
export const SHIPPING_CENTS = 9900;

export function formatMoney(cents: number): string {
  return formatter.format(cents / 100);
}
