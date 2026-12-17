import { useId } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import Card from "@/components/atoms/card/card";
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

const RADIO = 42;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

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
          <svg viewBox="0 0 100 100" className={styles.svg} style={{ color }} aria-hidden="true">
            <circle className={styles.track} cx="50" cy="50" r={RADIO} stroke={color} />
            {valor > 0 ? (
              <circle
                className={styles.arc}
                cx="50"
                cy="50"
                r={RADIO}
                stroke={color}
                strokeDasharray={`${(valor / 100) * CIRCUNFERENCIA} ${CIRCUNFERENCIA}`}
              />
            ) : null}
          </svg>
          <figcaption className={styles.centro}>
            <span className={styles.principal}>{principal}</span>
            <span className={styles.secundario}>{secundario}</span>
          </figcaption>
        </figure>

        {detalle ? (
          <ul className={styles.detalle}>
            {detalle.calificacion ? (
              <li className={styles.calificacion} style={{ color }}>
                {detalle.calificacion}
              </li>
            ) : null}
            {detalle.lineas.map((linea, index) => (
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
