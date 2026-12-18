import { useId } from "react";
import Anillo from "@/components/atoms/anillo/anillo";
import Card from "@/components/atoms/card/card";
import LineasDetalle from "@/components/atoms/lineas-detalle/lineas-detalle";
import { colorDePorcentaje, type LineaDetalle } from "@/lib/portal-ventas-colaborador";
import styles from "./dona-indicador.module.scss";

interface DonaIndicadorProps {
  titulo: string;
  /** 0 a 100. Define cuánto se llena la dona y su color (rojo, naranja, azul o verde). */
  porcentaje: number;
  /** Texto grande del centro. */
  principal: string;
  /** Texto chico del centro, debajo del principal. */
  secundario: string;
  /** `lg` para los indicadores principales: 25% más grande que `md`. */
  size?: "md" | "lg";
  /** Visible pero apagada (ej. indicador que todavía no tiene datos). */
  disabled?: boolean;
  /** Qué mide: globo que aparece al pasar el mouse o al enfocar la tarjeta. */
  ayuda?: string;
  /** Líneas debajo de la dona. */
  detalle?: {
    /** Primera línea, en negrita y con el color de la dona. */
    calificacion?: string;
    /** Cada tramo con `variacion` lleva flecha: positiva sube, negativa baja. */
    lineas: LineaDetalle[];
  };
}

/** Indicador en forma de dona con dos textos en el centro. */
export function DonaIndicador({
  titulo,
  porcentaje,
  principal,
  secundario,
  size = "md",
  disabled = false,
  ayuda,
  detalle,
}: DonaIndicadorProps) {
  const ayudaId = useId();
  const valor = Math.min(Math.max(porcentaje, 0), 100);
  const color = colorDePorcentaje(valor);

  return (
    <div
      className={styles.contenedor}
      tabIndex={ayuda ? 0 : undefined}
      aria-describedby={ayuda ? ayudaId : undefined}
    >
      <Card
        title={titulo}
        className={`${styles.dona} ${styles[size]} ${disabled ? styles.disabled : ""}`}
      >
        <figure
          className={styles.figure}
          role="img"
          aria-label={`${titulo}: ${principal}. ${secundario}${disabled ? " (no disponible)" : ""}`}
        >
          <Anillo porcentaje={valor} color={color}>
            <span className={styles.principal}>{principal}</span>
            <span className={styles.secundario}>{secundario}</span>
          </Anillo>
        </figure>

        {detalle ? (
          <LineasDetalle calificacion={detalle.calificacion} color={color} lineas={detalle.lineas} />
        ) : null}
      </Card>
      {ayuda ? (
        <span id={ayudaId} role="tooltip" className={styles.ayuda}>
          {ayuda}
        </span>
      ) : null}
    </div>
  );
}
