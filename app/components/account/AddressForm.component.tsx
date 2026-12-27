"use client";

import { useId, useState } from "react";
import { toMessage } from "@/libs/api";
import type { Address, AddressInput } from "@/types/Address.model";
import Notice from "../ui/Notice.component";
import { field, fieldLabel, primaryButton, textButton } from "../ui/styles";

const STATES = [
  "Aguascalientes",
  "Baja California",
  "Baja California Sur",
  "Campeche",
  "Chiapas",
  "Chihuahua",
  "Ciudad de México",
  "Coahuila",
  "Colima",
  "Durango",
  "Estado de México",
  "Guanajuato",
  "Guerrero",
  "Hidalgo",
  "Jalisco",
  "Michoacán",
  "Morelos",
  "Nayarit",
  "Nuevo León",
  "Oaxaca",
  "Puebla",
  "Querétaro",
  "Quintana Roo",
  "San Luis Potosí",
  "Sinaloa",
  "Sonora",
  "Tabasco",
  "Tamaulipas",
  "Tlaxcala",
  "Veracruz",
  "Yucatán",
  "Zacatecas",
];

const NOT_BLANK = { pattern: ".*\\S.*", title: "Escribe al menos un carácter" };

const FIELDS = [
  {
    name: "recipientName",
    label: "Quién recibe",
    autoComplete: "name",
    ...NOT_BLANK,
  },
  {
    name: "phone",
    label: "Teléfono (10 dígitos)",
    autoComplete: "tel-national",
    inputMode: "numeric",
    pattern: "[0-9]{10}",
    title: "10 dígitos, sin espacios",
  },
  {
    name: "street",
    label: "Calle, número y colonia",
    autoComplete: "street-address",
    ...NOT_BLANK,
  },
  {
    name: "zipCode",
    label: "Código postal",
    autoComplete: "postal-code",
    inputMode: "numeric",
    pattern: "[0-9]{5}",
    title: "5 dígitos",
  },
  {
    name: "city",
    label: "Ciudad o municipio",
    autoComplete: "address-level2",
    ...NOT_BLANK,
  },
] as const;

export default function AddressForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Address;
  submitLabel: string;
  onSubmit: (input: AddressInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    setPending(true);
    setError(null);
    try {
      await onSubmit({
        recipientName: read("recipientName"),
        phone: read("phone"),
        street: read("street"),
        city: read("city"),
        state: read("state"),
        zipCode: read("zipCode"),
        references: read("references"),
        ...(form.has("isDefault") && { isDefault: true }),
      });
    } catch (reason) {
      setError(toMessage(reason));
    }
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {FIELDS.map(({ name, label, ...input }) => (
        <div key={name}>
          <label htmlFor={`${id}-${name}`} className={fieldLabel}>
            {label}
          </label>
          <input
            {...input}
            id={`${id}-${name}`}
            name={name}
            required
            defaultValue={initial?.[name]}
            className={field}
          />
        </div>
      ))}
      <div>
        <label htmlFor={`${id}-state`} className={fieldLabel}>
          Estado
        </label>
        <select
          id={`${id}-state`}
          name="state"
          required
          autoComplete="address-level1"
          defaultValue={initial?.state ?? ""}
          className={field}
        >
          <option value="" disabled>
            Elige un estado
          </option>
          {STATES.map((state) => (
            <option key={state}>{state}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-references`} className={fieldLabel}>
          Referencias (opcional)
        </label>
        <input
          id={`${id}-references`}
          name="references"
          defaultValue={initial?.references ?? ""}
          className={field}
        />
      </div>
      {!initial?.isDefault && (
        <label className="flex items-center gap-3 text-sm text-slate-600 sm:col-span-2">
          <input
            type="checkbox"
            name="isDefault"
            className="accent-brand-primary"
          />
          Usar como dirección predeterminada
        </label>
      )}
      {error && (
        <div className="sm:col-span-2">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <div className="flex items-center gap-6 sm:col-span-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Guardando…" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className={textButton}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
