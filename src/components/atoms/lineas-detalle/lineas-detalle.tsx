import { ArrowDown, ArrowUp } from "lucide-react";
import type { LineaDetalle } from "@/lib/portal-ventas-colaborador";
import styles from "./lineas-detalle.module.scss";

type LineasDetalleProps = {
  /** Primera línea, en negrita y con `color`. */
  calificacion?: string;
  color: string;
  /** Cada tramo con `variacion` lleva flecha: positiva sube, negativa baja. */
  lineas: LineaDetalle[];
};

/** Calificación y líneas cortas de un indicador (rankings, variación). */
export default function LineasDetalle({ calificacion, color, lineas }: LineasDetalleProps) {
  return (
    <ul className={styles.detalle}>
      {calificacion ? (
        <li className={styles.calificacion} style={{ color }}>
          {calificacion}
        </li>
      ) : null}
      {lineas.map((linea, index) => (
        <li key={index} className={styles.linea}>
          {linea.map((tramo, tramoIndex) => (
            <span key={tramoIndex} className={styles.tramo}>
              {tramoIndex > 0 ? <span className={styles.separador}>·</span> : null}
              {tramo.etiqueta ? <span>{tramo.etiqueta}</span> : null}
              {tramo.variacion === undefined ? null : tramo.variacion >= 0 ? (
                <ArrowUp size={14} className={styles.sube} aria-label="Sube" />
              ) : (
                <ArrowDown size={14} className={styles.baja} aria-label="Baja" />
              )}
              {tramo.texto}
            </span>
          ))}
        </li>
      ))}
    </ul>
  );
}
