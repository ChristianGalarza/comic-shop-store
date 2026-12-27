"use client";

import { useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { api, toMessage } from "@/libs/api";
import type { Address, AddressInput } from "@/types/Address.model";
import ConfirmButton from "../ui/ConfirmButton.component";
import Notice from "../ui/Notice.component";
import { card, secondaryButton, textButton } from "../ui/styles";
import AddressForm from "./AddressForm.component";
import AddressText from "./AddressText.component";

export default function AddressManager() {
  const { data, error: loadError, reload } = useApiData<Address[]>("/me/addresses");
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(input: AddressInput) {
    if (editing === "new") {
      await api("/me/addresses", { method: "POST", body: input, auth: true });
    } else {
      await api(`/me/addresses/${editing}`, {
        method: "PATCH",
        body: input,
        auth: true,
      });
    }
    setEditing(null);
    reload();
  }

  async function remove(id: number) {
    setDeleting(true);
    setError(null);
    try {
      await api(`/me/addresses/${id}`, { method: "DELETE", auth: true });
      reload();
    } catch (reason) {
      setError(toMessage(reason));
    }
    setDeleting(false);
  }

  return (
    <section aria-labelledby="direcciones" className="space-y-6">
      <h2 id="direcciones" className="text-2xl font-black tracking-tight">
        Mis direcciones
      </h2>
      {error && <Notice tone="error">{error}</Notice>}
      {loadError && (
        <Notice tone="error">
          {loadError}{" "}
          <button
            type="button"
            onClick={reload}
            className="cursor-pointer font-bold underline"
          >
            Reintentar
          </button>
        </Notice>
      )}
      {!data && !loadError && (
        <p role="status" className="text-slate-500">
          Cargando tus direcciones…
        </p>
      )}
      {data?.length === 0 && editing !== "new" && (
        <p className="text-slate-500">Aún no guardas ninguna dirección.</p>
      )}
      {data?.map((address) => (
        <div key={address.id} className={card}>
          {editing === address.id ? (
            <AddressForm
              initial={address}
              submitLabel="Guardar cambios"
              onSubmit={save}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <>
              <AddressText address={address} />
              <div className="mt-5 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => setEditing(address.id)}
                  className={textButton}
                >
                  Editar
                </button>
                <ConfirmButton
                  label="Borrar"
                  question="¿Borrar esta dirección?"
                  confirmLabel="Sí, borrar"
                  pending={deleting}
                  onConfirm={() => remove(address.id)}
                />
              </div>
            </>
          )}
        </div>
      ))}
      {data &&
        (editing === "new" ? (
          <div className={card}>
            <h3 className="mb-6 font-black">Nueva dirección</h3>
            <AddressForm
              submitLabel="Guardar dirección"
              onSubmit={save}
              onCancel={() => setEditing(null)}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={secondaryButton}
          >
            Añadir dirección
          </button>
        ))}
    </section>
  );
}
