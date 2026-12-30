"use client";

import { useSubscriptions } from "@/hooks/useSubscriptions";
import { formatReleaseDate } from "@/libs/dates";
import type { SeriesSummary } from "@/types/Series.model";
import Notice from "../ui/Notice.component";
import ProductImage from "../ui/ProductImage.component";
import { card } from "../ui/styles";
import FollowButton from "./FollowButton.component";

export default function SeriesGrid({
  items,
  returnTo,
}: {
  items: SeriesSummary[];
  returnTo: string;
}) {
  const subscriptions = useSubscriptions();

  return (
    <div className="space-y-6">
      {subscriptions.error && (
        <Notice tone="error">
          {subscriptions.error}{" "}
          <button
            type="button"
            onClick={subscriptions.reload}
            className="cursor-pointer font-bold underline"
          >
            Reintentar
          </button>
        </Notice>
      )}
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((series) => (
          <li
            key={series.id}
            className={`${card} flex flex-col justify-between gap-5`}
          >
            <div className="flex gap-5">
              <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <ProductImage
                  src={series.next?.imageUrl}
                  alt={`Portada de ${series.name}`}
                  sizes="6rem"
                />
              </div>
              <div className="min-w-0 break-words text-sm">
                <h2 className="text-lg font-black leading-tight tracking-tight">
                  {series.name}
                </h2>
                <p className="mt-1 text-slate-500">{series.publisherName}</p>
                <NextIssue next={series.next} />
              </div>
            </div>
            <FollowButton
              series={series}
              subscriptions={subscriptions}
              returnTo={returnTo}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function NextIssue({ next }: { next: SeriesSummary["next"] }) {
  if (!next) {
    return (
      <p className="mt-4 text-slate-500">Aún no se anuncia el próximo número.</p>
    );
  }
  return (
    <p className="mt-4 text-slate-600">
      <span className="block font-bold text-brand-dark">
        Próximo número{next.issueNumber && `: #${next.issueNumber}`}
      </span>
      {next.releaseDate && `Sale el ${formatReleaseDate(next.releaseDate)}`}
    </p>
  );
}
