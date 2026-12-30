"use client";

import { useSubscriptions } from "@/hooks/useSubscriptions";
import Notice from "../ui/Notice.component";
import { card } from "../ui/styles";
import FollowButton from "./FollowButton.component";

/** Bloque de la ficha de un cómic para seguir su serie. */
export default function FollowSeries({
  series,
  returnTo,
}: {
  series: { id: number; name: string };
  returnTo: string;
}) {
  const subscriptions = useSubscriptions();

  return (
    <section aria-labelledby="seguir-serie" className={`${card} space-y-4`}>
      <div>
        <h2 id="seguir-serie" className="font-black">
          ¿Coleccionas {series.name}?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Síguela y recibes cada número nuevo: lo pagas antes de su fecha límite
          y cancelas cuando quieras.
        </p>
      </div>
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
      <FollowButton
        series={series}
        subscriptions={subscriptions}
        returnTo={returnTo}
      />
    </section>
  );
}
