import Link from "next/link";
import Notice from "../ui/Notice.component";
import { primaryButton } from "../ui/styles";

/** Estados del carrito en los que todavía no hay artículos que mostrar. */
export default function CartStatus({
  status,
  error,
  onRetry,
}: {
  status: "loading" | "empty" | "error";
  error: string | null;
  onRetry: () => void;
}) {
  if (status === "loading") {
    return (
      <p role="status" className="text-slate-500">
        Cargando tu carrito…
      </p>
    );
  }
  if (status === "error") {
    return (
      <Notice tone="error">
        {error}{" "}
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer font-bold underline"
        >
          Reintentar
        </button>
      </Notice>
    );
  }
  return (
    <div className="py-16 text-center">
      <p className="mb-8 text-slate-500">Tu carrito está vacío.</p>
      <Link href="/catalogo" className={primaryButton}>
        Ver catálogo
      </Link>
    </div>
  );
}
