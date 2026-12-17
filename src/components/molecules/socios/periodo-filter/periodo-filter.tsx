"use client";

import { useState, type ReactNode } from "react";
import { PortalDatePicker } from "@/components/molecules/expedientes/PortalDatePicker";
import type { ModoPeriodo, OpcionMes } from "@/lib/portal-ventas-colaborador";
import styles from "./periodo-filter.module.scss";

interface PeriodoFilterProps {
  modo: ModoPeriodo;
  /** Valor aplicado para este modo (YYYY-MM-DD o YYYY-MM); vacío si el aplicado es del otro modo. */
  valor: string;
  /** Con qué arranca el borrador cuando no hay valor aplicado. */
  valorInicial: string;
  meses: OpcionMes[];
  /** YYYY-MM-DD. Límites del calendario en modo día. */
  minDia?: string;
  maxDia?: string;
  onApply: (valor: string) => void;
  disabled?: boolean;
  /** Selector de modo (Día / Mes), arriba del campo. */
  children?: ReactNode;
}

export function PeriodoFilter({
  modo,
  valor,
  valorInicial,
  meses,
  minDia,
  maxDia,
  onApply,
  disabled = false,
  children,
}: PeriodoFilterProps) {
  // Si cambia el modo o el valor aplicado, el padre remonta el componente con `key`.
  const [draft, setDraft] = useState(valor || valorInicial);

  return (
    <div className={styles.filter}>
      {children ? <div className={styles.modo}>{children}</div> : null}

      <div className={styles.field}>
        {modo === "dia" ? (
          <PortalDatePicker
            tone="socios"
            aria-label="Día"
            value={draft}
            minValue={minDia}
            maxValue={maxDia}
            onChange={setDraft}
          />
        ) : (
          <select
            className={styles.select}
            aria-label="Mes"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          >
            {meses.map((mes) => (
              <option key={mes.value} value={mes.value}>
                {mes.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <button
        type="button"
        className={styles.applyButton}
        disabled={disabled || !draft || draft === valor}
        onClick={() => onApply(draft)}
      >
        Filtrar
      </button>
    </div>
  );
}
