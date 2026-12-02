"use client";

import { useState } from "react";
import { instrumentSerif, jost } from "@/lib/fuentes-navidad";
import styles from "./premio-sorteo.module.scss";

type PremioSorteoProps = {
  cantidad: number;
  /** Qué se sortea; null = sorpresa. */
  nombre: string | null;
  /** Foto del premio (PNG sin fondo queda mejor). */
  imagenUrl?: string | null;
};

/** Lo que está en juego en el sorteo: cantidad, foto y nombre del premio. */
export default function PremioSorteo({ cantidad, nombre, imagenUrl }: PremioSorteoProps) {
  const [sinFoto, setSinFoto] = useState(false);
  return (
    <div className={styles.premio}>
      <p className={`${styles.etiqueta} ${jost.className}`}>Premios en juego</p>
      <p className={`${styles.cantidad} ${jost.className}`}>{cantidad}</p>
      {imagenUrl && !sinFoto && (
        // eslint-disable-next-line @next/next/no-img-element -- link firmado del bucket, cambia en cada carga
        <img
          src={imagenUrl}
          alt={nombre ? `${nombre}, premio del sorteo` : "Premio del sorteo"}
          className={styles.foto}
          onError={() => setSinFoto(true)}
        />
      )}
      <p className={`${styles.nombre} ${instrumentSerif.className}`}>{nombre ?? "Regalo sorpresa"}</p>
    </div>
  );
}
