import Badge from "@/components/atoms/badge/badge";
import styles from "./lista-variaciones.module.scss";

export type ItemVariacion = {
  etiqueta: string;
  /** Ya formateado (ej. "+221,2%"). */
  texto: string;
  /** Con valor, pastilla verde con ▲ o roja con ▼. */
  variacion?: number;
};

type ListaVariacionesProps = { items: ItemVariacion[] };

/** Cada fila es una pastilla "etiqueta ▲ valor" del color de la flecha. */
export default function ListaVariaciones({ items }: ListaVariacionesProps) {
  return (
    <ul className={styles.lista}>
      {items.map((item) => {
        const sube = item.variacion !== undefined && item.variacion >= 0;
        return (
          <li key={item.etiqueta}>
            <Badge color={item.variacion === undefined ? "neutral" : sube ? "success" : "danger"}>
              <span className={styles.etiqueta}>{item.etiqueta}</span>
              {item.variacion === undefined ? null : (
                <span aria-label={sube ? "Sube" : "Baja"}>{sube ? "▲" : "▼"}</span>
              )}
              <span className={styles.valor}>{item.texto}</span>
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
