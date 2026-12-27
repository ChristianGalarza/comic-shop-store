export default function SectionError({ dark = false }: { dark?: boolean }) {
  return (
    <p
      role="status"
      className={`rounded-2xl border border-dashed px-6 py-10 text-center text-sm ${
        dark ? "border-white/20 text-slate-300" : "border-slate-300 text-slate-500"
      }`}
    >
      No pudimos cargar esta sección
    </p>
  );
}
