import type { ReactNode } from "react";
import styles from "./barra-cambios.module.scss";

type BarraCambiosProps = {
  titulo: string;
  /** "Quitás 1 producto · sumás 2 productos". */
  resumen: string;
  /** Botones para descartar y guardar. */
  children: ReactNode;
};

/** Barra pegada abajo con los cambios sin guardar. */
export default function BarraCambios({ titulo, resumen, children }: BarraCambiosProps) {
  return (
    <div className={styles.barra} role="region" aria-label="Cambios sin guardar">
      <p className={styles.texto}>
        <strong>{titulo}</strong> · {resumen}
      </p>
      <div className={styles.botones}>{children}</div>
    </div>
  );
}
