"use client";

import { api } from "@/libs/api";
import type { PullList, Subscription } from "@/types/PullList.model";
import { useApiData } from "./useApiData";

/** Series que sigue el cliente; sin sesión no pide nada. */
export function useSubscriptions() {
  const { data, error, reload, mutate } = useApiData<PullList>("/me/pull-list");

  async function follow(seriesId: number) {
    const subscription = await api<Subscription>("/me/subscriptions", {
      method: "POST",
      body: { seriesId },
      auth: true,
    });
    mutate((list) => ({
      ...list,
      subscriptions: [...list.subscriptions, subscription],
    }));
  }

  return {
    followedIds: data && new Set(data.subscriptions.map(({ series }) => series.id)),
    error,
    reload,
    follow,
  };
}
