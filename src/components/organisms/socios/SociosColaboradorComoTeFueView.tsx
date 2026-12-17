"use client";

import { Trophy } from "lucide-react";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import { usePeriodoVentas } from "@/lib/use-periodo-ventas";
import { SociosVentasEncabezado } from "./SociosVentasEncabezado";
import styles from "./SociosColaboradorVentasView.module.scss";

/** Ventas → Cómo te fue: mismo filtro que Resumen; las visuales todavía no están. */
export function SociosColaboradorComoTeFueView() {
  const estado = usePeriodoVentas("colaboradores-ventas-como-te-fue");

  return (
    <div className={styles.view}>
      <SociosVentasEncabezado seccion="Cómo te fue" estado={estado} />
      <EmptyState
        icon={Trophy}
        title="Muy pronto"
        text="Estamos preparando esta sección. Acá vas a ver cómo te fue en el período que elijas."
        variant="dashed"
      />
    </div>
  );
}
