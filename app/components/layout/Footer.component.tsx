import Link from "next/link";
import { BookOpen } from "lucide-react";

const MENUS = [
  {
    title: "TIENDA ONLINE",
    links: [
      { href: "/catalogo", label: "Catálogo completo" },
      { href: "/catalogo?type=COMIC", label: "Cómics" },
      { href: "/catalogo?type=MERCH", label: "Mercancía" },
      { href: "/catalogo?condition=USED", label: "Usados" },
      { href: "/catalogo?preorder=true", label: "Preventas" },
      { href: "/series", label: "Series" },
    ],
  },
  {
    title: "TU CUENTA",
    links: [
      { href: "/cuenta", label: "Mi cuenta" },
      { href: "/mis-pedidos", label: "Mis pedidos" },
      { href: "/mi-pull-list", label: "Mi pull list" },
      { href: "/carrito", label: "Carrito" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-brand-dark text-white pt-24 pb-12 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
          {/* Identidad de Marca */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-brand-primary p-2 rounded-xl">
                <BookOpen size={24} className="text-white" aria-hidden />
              </div>
              <span className="font-black text-2xl tracking-tighter uppercase italic">
                ZONACÓMIC
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Cómics nuevos, portadas variantes, ejemplares usados y mercancía,
              con envío a todo México.
            </p>
          </div>

          {MENUS.map((menu) => (
            <nav key={menu.title} aria-label={menu.title}>
              <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-indigo-400 mb-10">
                {menu.title}
              </h2>
              <ul className="space-y-4 text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                {menu.links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-block hover:text-white hover:translate-x-1 transition-all"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Barra Inferior */}
        <div className="border-t border-white/5 pt-10 text-[9px] font-black text-slate-500 uppercase tracking-[0.5em] text-center md:text-left">
          © 2026 ZONACÓMIC
        </div>
      </div>
    </footer>
  );
}
