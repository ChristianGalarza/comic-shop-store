"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/app/components/providers/SessionProvider.component";
import { api, toMessage } from "@/libs/api";

interface Result<T> {
  key: string;
  data: T | null;
  error: string | null;
}

/** Carga un recurso del cliente autenticado; sin sesión no pide nada. */
export function useApiData<T>(path: string) {
  const { session } = useSession();
  const userId = session?.user.id;
  const key = userId ? `${userId} ${path}` : null;
  const [result, setResult] = useState<Result<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    let active = true;
    api<T>(path, { auth: true }).then(
      (data) => {
        if (active) setResult({ key, data, error: null });
      },
      (error: unknown) => {
        if (!active) return;
        setResult((previous) => ({
          key,
          data: previous?.key === key ? previous.data : null,
          error: toMessage(error),
        }));
      },
    );
    return () => {
      active = false;
    };
  }, [key, path, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  /** Aplica a lo ya cargado lo que devolvió una escritura, sin volver a pedirlo. */
  const mutate = useCallback(
    (update: (data: T) => T) =>
      setResult((previous) =>
        previous?.data
          ? { ...previous, data: update(previous.data) }
          : previous,
      ),
    [],
  );
  const current = result?.key === key ? result : null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    reload,
    mutate,
  };
}
