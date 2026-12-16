"use client";

import { useState } from "react";

/** <img> que cambia a una imagen de respaldo si la URL de la API falla. */
export default function SafeImg({ src, fallback, alt = "", className = "", ...rest }) {
  const [failed, setFailed] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={failed && fallback ? fallback : src}
      alt={alt}
      className={className}
      onError={() => !failed && fallback && setFailed(true)}
      {...rest}
    />
  );
}
