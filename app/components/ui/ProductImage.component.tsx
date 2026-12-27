"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

/** Rellena su contenedor `relative`; sin imagen (o si falla) muestra un fondo neutro. */
export default function ProductImage({
  src,
  alt,
  sizes,
  eager = false,
  className = "",
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) {
    return (
      <div
        role="img"
        aria-label={`${alt} (sin imagen)`}
        className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-300"
      >
        <ImageOff size={32} aria-hidden />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className={`object-cover ${className}`}
      onError={() => setFailedSrc(src)}
    />
  );
}
