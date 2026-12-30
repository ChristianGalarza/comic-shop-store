// releaseDate es un día de calendario guardado como medianoche UTC: con la zona
// horaria local se mostraría el día anterior.
const releaseFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const cutoffFormatter = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Mexico_City",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatReleaseDate(iso: string): string {
  return releaseFormatter.format(new Date(iso));
}

/**
 * Fecha límite de una preventa, en hora de la tienda. Se arma por partes porque la
 * puntuación y el «p.m.» de Intl cambian entre Node y los navegadores.
 */
export function formatCutoff(iso: string): string {
  const { weekday, day, month, hour, minute } = Object.fromEntries(
    cutoffFormatter
      .formatToParts(new Date(iso))
      .map(({ type, value }) => [type, value]),
  );
  const hours = Number(hour);
  return `${weekday} ${day} de ${month}, ${hours % 12 || 12}:${minute} ${hours < 12 ? "a.m." : "p.m."}`;
}

/** Depende del reloj: al renderizar, solo en componentes de servidor. */
export function isPast(iso: string): boolean {
  return Date.parse(iso) < Date.now();
}

/** Usa la zona horaria del navegador: solo para contenido cargado en cliente. */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}
