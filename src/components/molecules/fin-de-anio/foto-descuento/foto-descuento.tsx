"use client";

import { useState } from "react";
import styles from "./foto-descuento.module.scss";

type FotoDescuentoProps = {
  url: string;
  /** Texto para lectores de pantalla (ej. el título del descuento). */
  alt: string;
};

/** Foto del descuento del día; si el link falla, no se muestra. */
export default function FotoDescuento({ url, alt }: FotoDescuentoProps) {
  const [fallo, setFallo] = useState(false);
  if (fallo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- link firmado del bucket, cambia en cada carga
    <img src={url} alt={alt} className={styles.foto} onError={() => setFallo(true)} />
  );
}
