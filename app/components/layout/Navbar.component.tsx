"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import { getPublishers } from "@/libs/catalog";
import type { Publisher } from "@/types/Product.model";
import { useCart } from "../providers/CartProvider.component";

const SEARCH_ID = "buscar";

const NAV_LINKS = [
  { href: "/#novedades", label: "Novedades" },
  { href: "/#proximos", label: "Próximamente" },
  { href: "/series", label: "Series" },
  { href: "/mi-pull-list", label: "Mi pull list" },
];

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

export default function Navbar() {
  const pathname = usePathname();
  const { count } = useCart();
  const isScrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 20,
    () => false,
  );
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [publishers, setPublishers] = useState<Publisher[] | null>(null);
  const [publishersFailed, setPublishersFailed] = useState(false);
  const loadingPublishers = useRef(false);
  const hoveringCatalog = useRef(false);
  const catalogButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);

  // El estilo transparente solo se lee sobre el fondo oscuro del Hero.
  const solid = pathname !== "/" || isScrolled || mobileOpen;

  // Al abrir un menú y no al montar: así un fallo se reintenta en la siguiente apertura.
  async function loadPublishers() {
    if (publishers || loadingPublishers.current) return;
    loadingPublishers.current = true;
    setPublishersFailed(false);
    try {
      setPublishers(await getPublishers());
    } catch {
      setPublishersFailed(true);
    }
    loadingPublishers.current = false;
  }

  function openCatalog() {
    setCatalogOpen(true);
    void loadPublishers();
  }

  function closeMenus() {
    setCatalogOpen(false);
    setMobileOpen(false);
  }

  function handleSearch(event: React.MouseEvent) {
    closeMenus();
    const input = document.getElementById(SEARCH_ID);
    if (!input) return; // en otra ruta: navega y CatalogFilters toma el foco
    event.preventDefault();
    input.focus();
  }

  const publisherLinks = (
    <>
      {publishers?.map((publisher) => (
        <Link
          key={publisher.id}
          href={`/catalogo?publisher=${encodeURIComponent(publisher.slug)}`}
          onClick={closeMenus}
          className="block rounded-xl px-4 py-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
        >
          {publisher.name}
        </Link>
      ))}
      {publishers?.length === 0 && (
        <p className="px-4 py-2 text-slate-500">Aún no hay editoriales</p>
      )}
      {!publishers && (
        <p role="status" className="px-4 py-2 text-slate-500">
          {publishersFailed
            ? "No pudimos cargar las editoriales"
            : "Cargando…"}
        </p>
      )}
    </>
  );

  const linkStyle =
    "hover:text-indigo-400 transition-colors py-2 border-b-2 border-transparent hover:border-indigo-400";

  return (
    <nav
      aria-label="Principal"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (catalogOpen) catalogButton.current?.focus();
        if (mobileOpen) mobileButton.current?.focus();
        closeMenus();
      }}
      className={`fixed top-0 w-full z-50 transition-colors duration-200 px-4 py-4 md:px-12 ${
        solid
          ? "bg-white/95 backdrop-blur-md shadow-xl border-b border-indigo-50"
          : "bg-transparent"
      }`}
    >
      <div className="flex justify-between items-center">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-3 group"
        >
          <div className="bg-indigo-600 p-2 rounded-xl transform transition-transform group-hover:rotate-12">
            <BookOpen size={20} className="text-white" aria-hidden />
          </div>
          <span
            className={`font-black text-xl sm:text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r ${
              solid
                ? "from-slate-950 to-indigo-600"
                : "from-white to-indigo-400"
            }`}
          >
            ZONACÓMIC
          </span>
        </Link>

        {/* Enlaces de Navegación (Desktop) */}
        <div
          className={`hidden xl:flex items-center gap-8 whitespace-nowrap text-[10px] font-black uppercase tracking-[0.25em] ${
            solid ? "text-slate-500" : "text-slate-300"
          }`}
        >
          <div
            className="relative"
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              hoveringCatalog.current = true;
              openCatalog();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse") return;
              hoveringCatalog.current = false;
              setCatalogOpen(false);
            }}
            onBlur={(event) => {
              if (hoveringCatalog.current) return;
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setCatalogOpen(false);
              }
            }}
          >
            <button
              ref={catalogButton}
              type="button"
              aria-expanded={catalogOpen}
              aria-controls="menu-catalogo"
              onClick={() => {
                // Con el ratón encima ya está abierto: el clic no debe cerrarlo.
                if (catalogOpen && !hoveringCatalog.current) {
                  setCatalogOpen(false);
                } else {
                  openCatalog();
                }
              }}
              className={`flex cursor-pointer items-center uppercase tracking-[inherit] ${linkStyle}`}
            >
              CATÁLOGO <ChevronDown size={14} className="ml-1" aria-hidden />
            </button>
            <div
              id="menu-catalogo"
              hidden={!catalogOpen}
              className="absolute top-full left-0 w-[28rem] bg-white shadow-2xl rounded-xl border border-indigo-50"
            >
              <div className="grid grid-cols-[.5fr_1fr] gap-4 px-4 py-4">
                <Link
                  href="/catalogo"
                  onClick={closeMenus}
                  className="rounded-3xl px-6 py-5 hover:bg-indigo-50 transition-colors text-slate-600 hover:text-indigo-600"
                >
                  <div className="flex items-center gap-3 font-black uppercase text-sm tracking-[0.1em]">
                    <Star size={16} className="shrink-0" aria-hidden /> Todo el
                    catálogo
                  </div>
                </Link>
                <div className="rounded-3xl bg-slate-50 px-6 py-5">
                  <div className="mb-3 text-slate-500">Por editorial</div>
                  <div className="max-h-[60vh] space-y-2 overflow-y-auto">
                    {publisherLinks}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className={linkStyle}>
              {label}
            </Link>
          ))}
        </div>

        {/* Iconos y Acciones */}
        <div className="flex items-center gap-2 sm:gap-6">
          <Link
            href={`/catalogo#${SEARCH_ID}`}
            onClick={handleSearch}
            aria-label="Buscar en el catálogo"
            className={`hidden sm:block p-2 ${solid ? "text-slate-500" : "text-white/80"} hover:text-indigo-400 transition-colors`}
          >
            <Search size={18} aria-hidden />
          </Link>
          <Link
            href="/carrito"
            onClick={closeMenus}
            aria-label={`Carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`}
            className="relative group p-2"
          >
            <ShoppingCart
              size={20}
              aria-hidden
              className={`${solid ? "text-slate-700" : "text-white"} group-hover:text-indigo-400 transition-colors`}
            />
            <span className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white text-[9px] font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center border-2 border-white">
              {count}
            </span>
          </Link>
          <Link
            href="/cuenta"
            className={`${
              solid ? "bg-slate-950 text-white" : "bg-white text-slate-950"
            } hidden sm:block px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all transform hover:-translate-y-0.5 shadow-lg`}
          >
            MI CUENTA
          </Link>
          <button
            ref={mobileButton}
            type="button"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            aria-controls="menu-movil"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              if (!mobileOpen) void loadPublishers();
            }}
            className={`cursor-pointer p-2 xl:hidden ${solid ? "text-slate-700" : "text-white"}`}
          >
            {mobileOpen ? (
              <X size={22} aria-hidden />
            ) : (
              <Menu size={22} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <div
        id="menu-movil"
        hidden={!mobileOpen}
        className="mt-4 max-h-[calc(100dvh-6rem)] overflow-y-auto border-t border-slate-100 pt-4 text-sm font-bold text-slate-700 xl:hidden"
      >
        {[
          { href: "/catalogo", label: "Todo el catálogo" },
          ...NAV_LINKS,
          { href: "/cuenta", label: "Mi cuenta" },
          { href: "/mis-pedidos", label: "Mis pedidos" },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={closeMenus}
            className="block rounded-xl px-4 py-3 hover:bg-indigo-50"
          >
            {label}
          </Link>
        ))}
        <Link
          href={`/catalogo#${SEARCH_ID}`}
          onClick={handleSearch}
          className="block rounded-xl px-4 py-3 hover:bg-indigo-50"
        >
          Buscar
        </Link>
        <p className="px-4 pb-2 pt-4 text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">
          Por editorial
        </p>
        <div className="font-normal">{publisherLinks}</div>
      </div>
    </nav>
  );
}
