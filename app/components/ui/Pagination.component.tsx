import Link from "next/link";
import { secondaryButton } from "./styles";

export default function Pagination({
  label,
  page,
  lastPage,
  hrefFor,
}: {
  label: string;
  page: number;
  lastPage: number;
  hrefFor: (page: number) => string;
}) {
  if (lastPage <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="mt-20 flex flex-wrap items-center justify-center gap-6"
    >
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={secondaryButton}>
          Anterior
        </Link>
      )}
      <span className="text-sm text-slate-500">
        Página {page} de {lastPage}
      </span>
      {page < lastPage && (
        <Link href={hrefFor(page + 1)} className={secondaryButton}>
          Siguiente
        </Link>
      )}
    </nav>
  );
}
