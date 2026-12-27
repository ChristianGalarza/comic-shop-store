"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/app/components/providers/SessionProvider.component";
import { ApiError, api } from "@/libs/api";
import type { OrderDetail } from "@/types/Order.model";

const POLL_EVERY_MS = 3_000;
const POLL_FOR_MS = 30_000;

interface OrderState {
  order: OrderDetail | null;
  error: unknown;
  polling: boolean;
}

/**
 * Carga un pedido y, mientras siga PENDING, lo consulta cada 3 s durante 30 s:
 * Stripe avisa del pago a la API unos segundos después de devolver al cliente.
 */
export function useOrder(id: number) {
  const { session } = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<OrderState>({
    order: null,
    error: null,
    polling: false,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = Date.now() + POLL_FOR_MS;

    async function load() {
      let pending: boolean;
      let update: Partial<OrderState>;
      try {
        const order = await api<OrderDetail>(`/me/orders/${id}`, { auth: true });
        pending = order.status === "PENDING";
        update = { order, error: null };
      } catch (error) {
        // Un 4xx no se arregla solo; un corte de red o un 5xx, quizá.
        pending = !(
          error instanceof ApiError &&
          error.status >= 400 &&
          error.status < 500
        );
        update = { error };
      }
      if (!active) return;
      const polling = pending && Date.now() + POLL_EVERY_MS <= deadline;
      setState((previous) => ({ ...previous, ...update, polling }));
      if (polling) timer = setTimeout(load, POLL_EVERY_MS);
    }

    void load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id, userId, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  return { ...state, reload };
}
