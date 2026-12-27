/** Página interior: deja sitio a la barra de navegación fija. */
export default function PageShell({
  title,
  intro,
  children,
}: {
  title?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-7xl">
        {title && (
          <h1 className="mb-4 text-4xl font-black tracking-tighter text-brand-dark md:text-5xl">
            {title}
          </h1>
        )}
        {intro && <p className="mb-10 font-light text-slate-500">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
