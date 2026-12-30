"use client";

import { useRef, useState } from "react";
import { ApiError, api, toMessage } from "@/libs/api";
import type { CreatedOrder } from "@/types/Order.model";

/** Crea un pedido y lleva a la página de pago de Stripe. */
export function useCheckout() {
  const [created, setCreated] = useState<CreatedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // `pending` llega con el siguiente render; el ref frena un doble clic inmediato.
  const sending = useRef(false);

  /** Devuelve si el pedido se creó. */
  async function submit(path: string, body: object): Promise<boolean> {
    if (sending.current) return false;
    sending.current = true;
    setPending(true);
    setError(null);
    let order: CreatedOrder | null = null;
    try {
      order = await api<CreatedOrder>(path, {
        method: "POST",
        auth: true,
        body,
      });
      setCreated(order);
      window.location.assign(order.checkoutUrl);
    } catch (reason) {
      const unanswered = reason instanceof ApiError && reason.status === 0;
      setError(
        unanswered
          ? "No recibimos respuesta de la tienda. Revisa “Mis pedidos” antes de intentarlo otra vez: el pedido pudo haberse creado."
          : toMessage(reason),
      );
    }
    setPending(false);
    sending.current = false;
    return order !== null;
  }

  return { created, error, pending, submit, dismiss: () => setCreated(null) };
}
