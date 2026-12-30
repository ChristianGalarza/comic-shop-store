"use client";

import { useState } from "react";
import Link from "next/link";
import { api, toMessage } from "@/libs/api";
import type { Subscription } from "@/types/PullList.model";
import ConfirmButton from "../ui/ConfirmButton.component";
import Notice from "../ui/Notice.component";
import { card, secondaryButton } from "../ui/styles";

export default function SubscriptionList({
  subscriptions,
  onRemoved,
}: {
  subscriptions: Subscription[];
  onRemoved: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(id: number) {
    setRemoving(true);
    setError(null);
    try {
      await api(`/me/subscriptions/${id}`, { method: "DELETE", auth: true });
      onRemoved();
    } catch (reason) {
      setError(toMessage(reason));
    }
    setRemoving(false);
  }

  return (
    <section aria-labelledby="mis-series" className="space-y-6">
      <div>
        <h2 id="mis-series" className="text-2xl font-black tracking-tight">
          Mis series
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Al dejar de seguir una serie quitamos los números sin pagar que aún no
          cierran. Lo que ya pagaste sigue siendo tuyo.
        </p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {subscriptions.length === 0 ? (
        <p className="text-slate-500">Ya no sigues ninguna serie.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {subscriptions.map(({ id, quantity, series }) => (
            <li
              key={id}
              className={`${card} flex flex-wrap items-center justify-between gap-4`}
            >
              <div className="min-w-0 break-words text-sm">
                <h3 className="font-black">{series.name}</h3>
                <p className="text-slate-500">
                  {series.publisherName}
                  {quantity > 1 && ` · ${quantity} copias de cada número`}
                </p>
              </div>
              <ConfirmButton
                label="Dejar de seguir"
                question={`¿Dejar de seguir ${series.name}?`}
                confirmLabel="Sí, dejar de seguir"
                pending={removing}
                onConfirm={() => remove(id)}
              />
            </li>
          ))}
        </ul>
      )}
      <Link href="/series" className={secondaryButton}>
        Buscar más series
      </Link>
    </section>
  );
}
