import type { ReactNode } from "react";
import styles from "./anillo.module.scss";

type AnilloProps = {
  /** 0 a 100: cuánto se llena. */
  porcentaje: number;
  color: string;
  /** Lo que va en el centro. */
  children?: ReactNode;
};

const RADIO = 42;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

/** Anillo de progreso con contenido en el centro; ocupa el ancho que le dé el contenedor. */
export default function Anillo({ porcentaje, color, children }: AnilloProps) {
  const valor = Math.min(Math.max(porcentaje, 0), 100);
  return (
    <div className={styles.anillo}>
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
      <div className={styles.centro}>{children}</div>
    </div>
  );
}
