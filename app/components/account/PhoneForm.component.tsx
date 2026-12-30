"use client";

import { useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { api, toMessage } from "@/libs/api";
import type { Profile } from "@/types/Profile.model";
import Notice from "../ui/Notice.component";
import { field, fieldLabel, secondaryButton } from "../ui/styles";

export default function PhoneForm() {
  const { data: profile, error: loadError, reload, mutate } =
    useApiData<Profile>("/me");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = String(
      new FormData(event.currentTarget).get("phone") ?? "",
    ).trim();
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await api<Profile>("/me", {
        method: "PATCH",
        body: { phone: phone || null },
        auth: true,
      });
      mutate(() => updated);
      setSaved(true);
    } catch (reason) {
      setError(toMessage(reason));
    }
    setPending(false);
  }

  if (!profile) {
    return loadError ? (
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
    ) : (
      <p role="status" className="text-sm text-slate-500">
        Cargando tu teléfono…
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="telefono" className={fieldLabel}>
          Teléfono (10 dígitos)
        </label>
        <input
          id="telefono"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          pattern="[0-9]{10}"
          title="10 dígitos, sin espacios"
          aria-describedby="telefono-ayuda"
          defaultValue={profile.phone ?? ""}
          onChange={() => setSaved(false)}
          className={field}
        />
        <p id="telefono-ayuda" className="mt-2 text-xs text-slate-500">
          La tienda lo usa para avisarte de tus cómics.
        </p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {saved && <Notice tone="success">Guardamos tu teléfono.</Notice>}
      <button
        type="submit"
        disabled={pending}
        className={`${secondaryButton} w-full`}
      >
        {pending ? "Guardando…" : "Guardar teléfono"}
      </button>
    </form>
  );
}
