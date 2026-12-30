"use client";

import { useState } from "react";
import { api } from "@/libs/api";
import { SHIPPING_CENTS } from "@/libs/money";
import type { Address, AddressInput } from "@/types/Address.model";
import type { DeliveryInput, DeliveryMethod } from "@/types/Order.model";
import { useApiData } from "./useApiData";

/** Cómo recibe el cliente su pedido; `DeliveryPicker` lo muestra. */
export function useDeliveryChoice() {
  const { data: addresses, error, reload } = useApiData<Address[]>("/me/addresses");
  const [method, setMethod] = useState<DeliveryMethod>("SHIPPING");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  // Una dirección recién creada no está en la lista hasta que recarga: mientras
  // tanto no hay selección, en vez de enviar el pedido a la predeterminada.
  const selected =
    selectedId === null
      ? (addresses?.find((address) => address.isDefault) ?? addresses?.[0])
      : addresses?.find((address) => address.id === selectedId);
  const showForm = adding || addresses?.length === 0;

  async function addAddress(input: AddressInput) {
    const address = await api<Address>("/me/addresses", {
      method: "POST",
      body: input,
      auth: true,
    });
    setSelectedId(address.id);
    setAdding(false);
    reload();
  }

  /** null mientras falte elegir o guardar la dirección. */
  let input: DeliveryInput | null = null;
  if (method === "PICKUP") input = { deliveryMethod: method };
  else if (selected && !showForm) {
    input = { deliveryMethod: method, addressId: selected.id };
  }

  return {
    method,
    setMethod,
    addresses,
    error,
    reload,
    selected,
    select: setSelectedId,
    showForm,
    setAdding,
    addAddress,
    input,
    shippingCents: method === "PICKUP" ? 0 : SHIPPING_CENTS,
  };
}
