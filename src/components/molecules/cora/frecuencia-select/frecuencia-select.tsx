"use client";

import { useState } from "react";
import { FRECUENCIAS } from "@/lib/cora-nuevo-pedido";
import styles from "./frecuencia-select.module.scss";

type FrecuenciaSelectProps = {
  /** Para lectores de pantalla. */
  producto: string;
  dias: number;
  onChange: (dias: number) => void;
  /** "Cada" en vez de "Lo necesito cada". */
  corto?: boolean;
};

/** Cada cuántos días necesita un producto; "Otra" deja escribir el número. */
export default function FrecuenciaSelect({
  producto,
  dias,
  onChange,
  corto = false,
}: FrecuenciaSelectProps) {
  const [eligioOtra, setOtra] = useState(false);
  const otra = eligioOtra || !FRECUENCIAS.includes(dias);

  return (
    <span className={styles.frecuencia}>
      {corto ? "Cada" : "Lo necesito cada"}
      <select
        aria-label={`Cada cuánto necesitás ${producto}`}
        value={otra ? "otra" : String(dias)}
        onChange={(event) => {
          const { value } = event.target;
          setOtra(value === "otra");
          onChange(value === "otra" ? 0 : Number(value));
        }}
      >
        {FRECUENCIAS.map((f) => (
          <option key={f} value={f}>
            {f} días
          </option>
        ))}
        <option value="otra">Otra</option>
      </select>
      {otra ? (
        <>
          <input
            type="number"
            min="1"
            inputMode="numeric"
            aria-label={`Días entre pedidos de ${producto}`}
            value={dias || ""}
            onChange={(event) => onChange(Number(event.target.value))}
          />
          días
        </>
      ) : null}
    </span>
  );
}
