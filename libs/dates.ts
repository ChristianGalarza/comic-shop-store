// releaseDate es un día de calendario guardado como medianoche UTC: con la zona
// horaria local se mostraría el día anterior.
const releaseFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatReleaseDate(iso: string): string {
  return releaseFormatter.format(new Date(iso));
}

/** Usa la zona horaria del navegador: solo para contenido cargado en cliente. */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}
