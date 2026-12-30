"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import type { useSubscriptions } from "@/hooks/useSubscriptions";
import { toMessage } from "@/libs/api";
import { useSession } from "../providers/SessionProvider.component";
import Notice from "../ui/Notice.component";
import { secondaryButton } from "../ui/styles";

/** Sin sesión lleva a iniciarla y vuelve a `returnTo`. */
export default function FollowButton({
  series,
  subscriptions: { followedIds, follow },
  returnTo,
}: {
  series: { id: number; name: string };
  subscriptions: ReturnType<typeof useSubscriptions>;
  returnTo: string;
}) {
  const { session, ready } = useSession();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (ready && !session) {
    return (
      <Link
        href={`/cuenta?next=${encodeURIComponent(returnTo)}`}
        aria-label={`Seguir serie ${series.name}`}
        className={`${secondaryButton} w-full`}
      >
        <Plus size={16} aria-hidden /> Seguir serie
      </Link>
    );
  }

  if (followedIds?.has(series.id)) {
    return (
      <p
        role="status"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-4 text-sm"
      >
        <span className="inline-flex items-center gap-2 font-bold text-emerald-700">
          <Check size={16} aria-hidden /> Siguiendo
        </span>
        <Link
          href="/mi-pull-list"
          className="font-bold text-brand-primary underline underline-offset-4"
        >
          Ver mi pull list
        </Link>
      </p>
    );
  }

  async function handleFollow() {
    setPending(true);
    setError(null);
    try {
      await follow(series.id);
    } catch (reason) {
      setError(toMessage(reason));
    }
    setPending(false);
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        // Hasta saber qué series sigue, no se ofrece seguirla otra vez.
        disabled={pending || !followedIds}
        aria-label={`Seguir serie ${series.name}`}
        onClick={handleFollow}
        className={`${secondaryButton} w-full`}
      >
        <Plus size={16} aria-hidden />
        {pending ? "Un momento…" : "Seguir serie"}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
