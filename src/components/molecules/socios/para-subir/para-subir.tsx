import type { ReactNode } from "react";
import styles from "./para-subir.module.scss";

/** `color`: fondo de la caja (ej. el de la dona de ese ranking). */
export type ItemParaSubir = { id: string; etiqueta: string; color: string; textos: string[] };

type ParaSubirProps = {
  titulo: string;
  icon?: ReactNode;
  items: ItemParaSubir[];
};

/** Bloque llamativo con lo que te falta en cada ranking para subir de puesto. */
export default function ParaSubir({ titulo, icon, items }: ParaSubirProps) {
  return (
    <section className={styles.bloque} aria-label={titulo}>
      <p className={styles.titulo}>
        {icon}
        {titulo}
      </p>
      <ul className={styles.items}>
        {items.map((item) => (
          <li key={item.id} className={styles.item} style={{ "--color": item.color } as React.CSSProperties}>
            <span className={styles.etiqueta}>{item.etiqueta}</span>
            {item.textos.map((texto) => (
              <strong key={texto} className={styles.texto}>
                {texto}
              </strong>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}
