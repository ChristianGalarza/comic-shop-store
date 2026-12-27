"use client";

import { Minus, Plus } from "lucide-react";

const button =
  "cursor-pointer p-3 text-slate-600 transition-colors hover:text-brand-primary disabled:cursor-not-allowed disabled:text-slate-300";

export default function QuantityStepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-2xl border-2 border-slate-200 bg-white"
    >
      <button
        type="button"
        aria-label="Quitar una pieza"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Minus size={16} aria-hidden />
      </button>
      <output className="min-w-8 text-center text-sm font-bold">{value}</output>
      <button
        type="button"
        aria-label="Añadir una pieza"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
