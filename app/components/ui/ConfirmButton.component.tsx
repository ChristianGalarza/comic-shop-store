"use client";

import { useState } from "react";
import { textButton } from "./styles";

export default function ConfirmButton({
  label,
  question,
  confirmLabel,
  pending,
  onConfirm,
}: {
  label: string;
  question: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => Promise<void>;
}) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button
        type="button"
        className={textButton}
        onClick={() => setAsking(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-4">
      <span className="text-xs text-slate-600">{question}</span>
      <button
        type="button"
        autoFocus
        disabled={pending}
        className={`${textButton} text-red-700`}
        onClick={async () => {
          await onConfirm();
          setAsking(false);
        }}
      >
        {pending ? "Un momento…" : confirmLabel}
      </button>
      <button
        type="button"
        disabled={pending}
        className={textButton}
        onClick={() => setAsking(false)}
      >
        No
      </button>
    </span>
  );
}
