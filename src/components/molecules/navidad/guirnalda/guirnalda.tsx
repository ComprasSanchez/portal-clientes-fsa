import type { CSSProperties } from "react";
import styles from "./guirnalda.module.scss";

const COLORES = ["#e2342b", "#f0b91c", "#2f9e57", "#0b7690"];
const LUCES = 40;

type GuirnaldaProps = {
  className?: string;
  /** Cuelga debajo de su contenedor (ej. la barra de arriba en el celular). */
  colgada?: boolean;
};

/** Tira de luces navideñas que titilan (decorativa). */
export default function Guirnalda({ className = "", colgada = false }: GuirnaldaProps) {
  return (
    <div className={`${styles.guirnalda} ${colgada ? styles.colgada : ""} ${className}`} aria-hidden>
      {Array.from({ length: LUCES }, (_, i) => (
        <i
          key={i}
          className={styles.luz}
          style={{ "--color": COLORES[i % COLORES.length], "--i": i } as CSSProperties}
        />
      ))}
    </div>
  );
}
